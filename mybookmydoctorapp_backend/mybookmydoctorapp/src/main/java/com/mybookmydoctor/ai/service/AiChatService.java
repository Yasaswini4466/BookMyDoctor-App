package com.mybookmydoctor.ai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mybookmydoctor.ai.dto.*;
import com.mybookmydoctor.ai.entity.AiConversation;
import com.mybookmydoctor.ai.entity.AiMessage;
import com.mybookmydoctor.ai.entity.AppointmentDraft;
import com.mybookmydoctor.ai.repository.AiConversationRepository;
import com.mybookmydoctor.ai.repository.AiMessageRepository;
import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.AiServiceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.PatientRepository;
import com.mybookmydoctor.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Orchestrates the full AI conversation lifecycle:
 *   1. Resolves the current patient from the JWT principal.
 *   2. Loads / creates conversation history.
 *   3. Calls OpenAI with the appropriate system prompt.
 *   4. Executes database side-effects (doctor search, slot lookup, draft creation).
 *   5. Persists messages and returns a structured AiChatResponse.
 */
@Service
public class AiChatService {

    private static final Logger log = LoggerFactory.getLogger(AiChatService.class);

    /** Maximum number of past turns sent to OpenAI to stay within token limits. */
    private static final int MAX_HISTORY_MESSAGES = 10;

    private final OpenAiClient              openAiClient;
    private final AiPromptTemplates         promptTemplates;
    private final AiBookingService          bookingService;
    private final AiTriageService           triageService;
    private final AiRateLimiter             rateLimiter;
    private final AiConversationRepository  conversationRepo;
    private final AiMessageRepository      messageRepo;
    private final UserRepository            userRepository;
    private final PatientRepository         patientRepository;
    private final ObjectMapper              objectMapper;

    public AiChatService(OpenAiClient openAiClient,
                         AiPromptTemplates promptTemplates,
                         AiBookingService bookingService,
                         AiTriageService triageService,
                         AiRateLimiter rateLimiter,
                         AiConversationRepository conversationRepo,
                         AiMessageRepository messageRepo,
                         UserRepository userRepository,
                         PatientRepository patientRepository,
                         ObjectMapper objectMapper) {
        this.openAiClient     = openAiClient;
        this.promptTemplates  = promptTemplates;
        this.bookingService   = bookingService;
        this.triageService    = triageService;
        this.rateLimiter      = rateLimiter;
        this.conversationRepo = conversationRepo;
        this.messageRepo      = messageRepo;
        this.userRepository   = userRepository;
        this.patientRepository = patientRepository;
        this.objectMapper     = objectMapper;
    }

    // ─────────────────────────────── Main Chat ────────────────────────────────

    /**
     * Processes a patient's chat message through the booking assistant pipeline.
     */
    @Transactional
    public AiChatResponse chat(AiChatRequest request, String username) {
        rateLimiter.checkAndRecord(username);
        Patient patient = resolvePatient(username);

        // 1. Get or create conversation ──────────────────────────────────────────
        AiConversation conversation = resolveConversation(
                request.getConversationId(), patient,
                AiConversation.ConversationMode.BOOKING, request.getMessage());

        // 2. Load history for context window ─────────────────────────────────────
        List<Map<String, String>> historyMessages = buildHistoryForOpenAi(conversation);

        // 3. Persist user message ──────────────────────────────────────────────
        saveMessage(conversation, AiMessage.MessageRole.USER, request.getMessage(), null);

        // 4. Call OpenAI ──────────────────────────────────────────────────────────
        String systemPrompt = "TRIAGE".equalsIgnoreCase(request.getMode())
                ? promptTemplates.triageSystemPrompt()
                : promptTemplates.bookingSystemPrompt();

        ParsedAiIntent intent = callOpenAiSafely(systemPrompt, historyMessages, request.getMessage(), conversation);

        // 5. Execute data-layer side-effects ──────────────────────────────────────
        AiChatResponse response = new AiChatResponse();
        response.setConversationId(conversation.getConversationId());
        response.setReplyText(intent.getReplyText());
        response.setIntent(intent.getIntent());
        response.setActionType(intent.getActionType());
        response.setExtractedSpecialty(intent.getExtractedSpecialty());
        response.setExtractedLocation(intent.getExtractedLocation());
        response.setExtractedDate(intent.getExtractedDate());
        response.setExtractedTime(intent.getExtractedTime());
        response.setExtractedDoctorName(intent.getExtractedDoctorName());
        response.setFollowUpFields(intent.getFollowUpFields());
        response.setFollowUpQuestion(intent.getFollowUpQuestion());
        response.setSuggestedSpecialties(intent.getSuggestedSpecialties());
        response.setRequiresConfirmation(intent.isRequiresConfirmation());
        response.setUrgent(intent.isUrgent());
        response.setSafetyWarning(intent.getSafetyWarning());

        executeAction(intent, patient, conversation, response);

        // 6. Persist assistant message ─────────────────────────────────────────
        String structuredJson = toJson(intent);
        saveMessage(conversation, AiMessage.MessageRole.ASSISTANT, intent.getReplyText(), structuredJson);

        return response;
    }

    /**
     * Processes a patient's message through the triage pipeline.
     * Uses the triage system prompt and always looks up matching doctors.
     */
    @Transactional
    public AiChatResponse triage(AiChatRequest request, String username) {
        rateLimiter.checkAndRecord(username);
        Patient patient = resolvePatient(username);

        AiConversation conversation = resolveConversation(
                request.getConversationId(), patient,
                AiConversation.ConversationMode.TRIAGE, request.getMessage());

        List<Map<String, String>> historyMessages = buildHistoryForOpenAi(conversation);
        saveMessage(conversation, AiMessage.MessageRole.USER, request.getMessage(), null);

        ParsedAiIntent intent = callOpenAiSafely(
                promptTemplates.triageSystemPrompt(), historyMessages, request.getMessage(), conversation);

        AiChatResponse response = new AiChatResponse();
        response.setConversationId(conversation.getConversationId());
        response.setReplyText(intent.getReplyText());
        response.setIntent("TRIAGE");
        response.setActionType(intent.getActionType() != null ? intent.getActionType() : "TRIAGE_RESULT");
        response.setSuggestedSpecialties(intent.getSuggestedSpecialties());
        response.setUrgent(intent.isUrgent());
        response.setSafetyWarning(intent.getSafetyWarning());
        response.setFollowUpFields(Collections.emptyList());

        // Find matching doctors from DB for the suggested specialties
        if (intent.getSuggestedSpecialties() != null && !intent.getSuggestedSpecialties().isEmpty()) {
            List<AiDoctorDto> doctors = triageService.findDoctorsBySpecialties(
                    intent.getSuggestedSpecialties(), intent.getExtractedLocation());
            response.setSuggestedDoctors(doctors);
        }

        String structuredJson = toJson(intent);
        saveMessage(conversation, AiMessage.MessageRole.ASSISTANT, intent.getReplyText(), structuredJson);

        return response;
    }

    // ─────────────────────────────── Conversation History ────────────────────

    public List<ConversationSummaryDto> getHistory(String username) {
        Patient patient = resolvePatient(username);
        return conversationRepo.findByPatientOrderByUpdatedAtDesc(patient).stream()
                .map(c -> new ConversationSummaryDto(
                        c.getConversationId(),
                        c.getTitle(),
                        c.getMode().name(),
                        (int) messageRepo.countByConversation(c),
                        c.getCreatedAt(),
                        c.getUpdatedAt()))
                .collect(Collectors.toList());
    }

    public List<AiMessage> getConversationMessages(int conversationId, String username) {
        Patient patient = resolvePatient(username);
        AiConversation conversation = conversationRepo
                .findByConversationIdAndPatient(conversationId, patient)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Conversation not found or does not belong to this patient."));

        return messageRepo.findByConversationOrderByCreatedAtAsc(conversation);
    }

    // ─────────────────────────────── Action Executor ─────────────────────────

    /**
     * Based on the parsed intent's actionType, executes database-level operations
     * and populates the response with real data.
     */
    private void executeAction(ParsedAiIntent intent, Patient patient,
                               AiConversation conversation, AiChatResponse response) {

        String action = intent.getActionType() != null ? intent.getActionType() : "NONE";

        switch (action) {
            case "SHOW_DOCTORS" -> {
                List<AiDoctorDto> doctors = bookingService.searchDoctors(
                        intent.getExtractedSpecialty(),
                        intent.getExtractedLocation(),
                        intent.getExtractedDoctorName());
                response.setSuggestedDoctors(doctors);
                if (doctors.isEmpty()) {
                    response.setReplyText(response.getReplyText() +
                            "\n\nUnfortunately, I couldn't find any matching doctors in our database right now. " +
                            "Try browsing the Doctors section or adjusting your search.");
                }
            }

            case "SHOW_SLOTS" -> {
                // We need a doctorId — try to resolve from name
                Integer doctorId = resolveDoctorId(intent.getExtractedDoctorName(),
                        intent.getExtractedSpecialty(), intent.getExtractedLocation());
                if (doctorId != null) {
                    List<AiSlotDto> slots = bookingService.getSlotsForDoctor(
                            doctorId, intent.getExtractedDate());
                    response.setSuggestedSlots(slots);
                } else {
                    // Fall back to showing doctors so the user can pick one
                    response.setActionType("SHOW_DOCTORS");
                    List<AiDoctorDto> doctors = bookingService.searchDoctors(
                            intent.getExtractedSpecialty(), intent.getExtractedLocation(), null);
                    response.setSuggestedDoctors(doctors);
                }
            }

            case "CONFIRM_BOOKING" -> {
                // Create a draft — the patient must still press Confirm
                if (intent.getExtractedDoctorName() != null || intent.getExtractedSpecialty() != null) {
                    Integer doctorId = resolveDoctorId(intent.getExtractedDoctorName(),
                            intent.getExtractedSpecialty(), intent.getExtractedLocation());
                    if (doctorId != null) {
                        AppointmentDraft draft = bookingService.createDraft(
                                patient, doctorId,
                                intent.getExtractedDate(),
                                intent.getExtractedTime(),
                                conversation);
                        response.setDraftId(draft.getDraftId());
                        response.setRequiresConfirmation(true);
                    }
                }
            }

            case "TRIAGE_RESULT" -> {
                if (intent.getSuggestedSpecialties() != null && !intent.getSuggestedSpecialties().isEmpty()) {
                    List<AiDoctorDto> doctors = triageService.findDoctorsBySpecialties(
                            intent.getSuggestedSpecialties(), intent.getExtractedLocation());
                    response.setSuggestedDoctors(doctors);
                }
            }

            default -> { /* NONE, FOLLOW_UP, GREETING — no DB action needed */ }
        }
    }

    // ─────────────────────────────── Helpers ─────────────────────────────────

    private ParsedAiIntent callOpenAiSafely(String systemPrompt,
                                            List<Map<String, String>> history,
                                            String userMessage,
                                            AiConversation conversation) {
        try {
            List<Map<String, String>> messages =
                    OpenAiClient.buildMessages(systemPrompt, history, userMessage);
            return openAiClient.chatCompletion(messages);

        } catch (AiServiceException e) {
            log.error("AI call failed for conversation {}: {}", conversation.getConversationId(), e.getMessage());
            try {
                return objectMapper.readValue(AiPromptTemplates.FALLBACK_JSON, ParsedAiIntent.class);
            } catch (Exception ex) {
                ParsedAiIntent fallback = new ParsedAiIntent();
                fallback.setReplyText("I'm having trouble right now. Please try again in a moment.");
                return fallback;
            }
        }
    }

    private AiConversation resolveConversation(Integer conversationId, Patient patient,
                                               AiConversation.ConversationMode defaultMode,
                                               String firstMessage) {
        if (conversationId != null) {
            return conversationRepo.findByConversationIdAndPatient(conversationId, patient)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Conversation not found or does not belong to this patient."));
        }

        // Create new conversation — title is the first 80 chars of the message
        String title = firstMessage.length() > 80
                ? firstMessage.substring(0, 77) + "..."
                : firstMessage;
        AiConversation newConversation = new AiConversation();
        newConversation.setPatient(patient);
        newConversation.setTitle(title);
        newConversation.setMode(defaultMode);
        return conversationRepo.save(newConversation);
    }

    /**
     * Builds the message history list for OpenAI (last MAX_HISTORY_MESSAGES messages,
     * excluding the current user message which is added by the caller).
     */
    private List<Map<String, String>> buildHistoryForOpenAi(AiConversation conversation) {
        List<AiMessage> recent = messageRepo.findTop20ByConversationOrderByCreatedAtDesc(conversation);
        // Reverse to chronological order and limit
        Collections.reverse(recent);
        return recent.stream()
                .limit(MAX_HISTORY_MESSAGES)
                .map(m -> {
                    Map<String, String> msg = new HashMap<>();
                    msg.put("role", m.getRole() == AiMessage.MessageRole.USER ? "user" : "assistant");
                    msg.put("content", m.getContent());
                    return msg;
                })
                .collect(Collectors.toList());
    }

    private void saveMessage(AiConversation conversation, AiMessage.MessageRole role,
                             String content, String structuredData) {
        AiMessage msg = new AiMessage();
        msg.setConversation(conversation);
        msg.setRole(role);
        msg.setContent(content);
        msg.setStructuredData(structuredData);
        messageRepo.save(msg);
    }

    /**
     * Resolves a doctorId from the AI's extracted fields.
     * Searches by name first, then falls back to specialty+location search.
     */
    private Integer resolveDoctorId(String doctorName, String specialty, String location) {
        List<AiDoctorDto> candidates = bookingService.searchDoctors(specialty, location, doctorName);
        return candidates.isEmpty() ? null : candidates.get(0).getDoctorId();
    }

    /**
     * Resolves the Patient entity from the JWT username.
     */
    private Patient resolvePatient(String username) {
        User user = userRepository.findByUserName(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "userName", username));

        return patientRepository.findByUserUserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Patient profile not found for user: " + username));
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            log.warn("Failed to serialise AI intent to JSON: {}", e.getMessage());
            return null;
        }
    }
}
