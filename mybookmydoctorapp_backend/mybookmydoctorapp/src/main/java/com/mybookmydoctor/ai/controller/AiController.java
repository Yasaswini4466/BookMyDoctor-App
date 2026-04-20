package com.mybookmydoctor.ai.controller;

import com.mybookmydoctor.ai.dto.*;
import com.mybookmydoctor.ai.entity.AiMessage;
import com.mybookmydoctor.ai.service.AiBookingService;
import com.mybookmydoctor.ai.service.AiChatService;
import com.mybookmydoctor.dto.ApiResponse;
import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.PatientRepository;
import com.mybookmydoctor.repository.UserRepository;
import com.mybookmydoctor.entity.User;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * All AI endpoints. Every endpoint requires a valid JWT with ROLE_PATIENT.
 *
 * Base path: /api/ai  (configured via application context path /api)
 */
@RestController
@RequestMapping("/ai")
@PreAuthorize("hasRole('PATIENT')")
public class AiController {

    private static final Logger log = LoggerFactory.getLogger(AiController.class);

    private final AiChatService    chatService;
    private final AiBookingService bookingService;
    private final UserRepository   userRepository;
    private final PatientRepository patientRepository;

    public AiController(AiChatService chatService,
                        AiBookingService bookingService,
                        UserRepository userRepository,
                        PatientRepository patientRepository) {
        this.chatService       = chatService;
        this.bookingService    = bookingService;
        this.userRepository    = userRepository;
        this.patientRepository = patientRepository;
    }

    // ─────────────────────────────── Chat ────────────────────────────────────

    /**
     * POST /api/ai/chat
     * Main smart booking assistant endpoint.
     * Accepts natural language and returns structured AI response.
     */
    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<AiChatResponse>> chat(
            @Valid @RequestBody AiChatRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        log.debug("AI chat request from user: {}", userDetails.getUsername());
        AiChatResponse response = chatService.chat(request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("AI response generated", response));
    }

    /**
     * POST /api/ai/triage
     * Symptom-to-specialty triage endpoint.
     * Always uses the triage system prompt and adds safety guardrails.
     */
    @PostMapping("/triage")
    public ResponseEntity<ApiResponse<AiChatResponse>> triage(
            @Valid @RequestBody AiChatRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        log.debug("AI triage request from user: {}", userDetails.getUsername());
        AiChatResponse response = chatService.triage(request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Triage response generated", response));
    }

    // ─────────────────────────────── Booking Confirm ─────────────────────────

    /**
     * POST /api/ai/booking/confirm
     * Finalises an AppointmentDraft into a real Appointment.
     */
    @PostMapping("/booking/confirm")
    public ResponseEntity<ApiResponse<Appointment>> confirmBooking(
            @Valid @RequestBody BookingConfirmRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        Patient patient = resolvePatient(userDetails.getUsername());
        Appointment appointment = bookingService.confirmDraft(request.getDraftId(), patient);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Appointment confirmed successfully. Status: PENDING", appointment));
    }

    // ─────────────────────────────── Conversation History ────────────────────

    /**
     * GET /api/ai/history
     * Returns summary list of all past AI conversations for the logged-in patient.
     */
    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<ConversationSummaryDto>>> getHistory(
            @AuthenticationPrincipal UserDetails userDetails) {

        List<ConversationSummaryDto> history = chatService.getHistory(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Conversation history fetched", history));
    }

    /**
     * GET /api/ai/conversations/{conversationId}
     * Returns all messages within a specific conversation (patient-owned check enforced).
     */
    @GetMapping("/conversations/{conversationId}")
    public ResponseEntity<ApiResponse<List<AiMessage>>> getConversation(
            @PathVariable int conversationId,
            @AuthenticationPrincipal UserDetails userDetails) {

        List<AiMessage> messages =
                chatService.getConversationMessages(conversationId, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Messages fetched", messages));
    }

    // ─────────────────────────────── Action Endpoints ────────────────────────

    /**
     * POST /api/ai/actions/search-doctors
     * Direct doctor search without going through the AI (for manual selections).
     */
    @PostMapping("/actions/search-doctors")
    public ResponseEntity<ApiResponse<List<AiDoctorDto>>> searchDoctors(
            @RequestBody SearchDoctorsRequest request) {

        List<AiDoctorDto> doctors = bookingService.searchDoctors(
                request.getSpecialty(), request.getLocation(), request.getDoctorName());
        return ResponseEntity.ok(ApiResponse.success("Doctors fetched", doctors));
    }

    /**
     * POST /api/ai/actions/get-slots
     * Returns available time slots for a specific doctor.
     */
    @PostMapping("/actions/get-slots")
    public ResponseEntity<ApiResponse<List<AiSlotDto>>> getSlots(
            @Valid @RequestBody GetSlotsRequest request) {

        List<AiSlotDto> slots =
                bookingService.getSlotsForDoctor(request.getDoctorId(), request.getPreferredDate());
        return ResponseEntity.ok(ApiResponse.success("Slots fetched", slots));
    }

    /**
     * POST /api/ai/actions/create-booking-draft
     * Creates a pending booking draft ready for patient confirmation.
     */
    @PostMapping("/actions/create-booking-draft")
    public ResponseEntity<ApiResponse<AiChatResponse>> createDraft(
            @Valid @RequestBody BookingDraftRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        Patient patient = resolvePatient(userDetails.getUsername());

        // Resolve optional conversation
        com.mybookmydoctor.ai.entity.AiConversation conversation = null;
        if (request.getConversationId() != null) {
            // Conversation is optional for draft creation; if missing, proceed without it
            try {
                List<AiMessage> messages =
                        chatService.getConversationMessages(request.getConversationId(), userDetails.getUsername());
                // Conversation exists and belongs to patient — retrieve the entity via service
            } catch (ResourceNotFoundException ignored) { /* conversation doesn't exist or wrong patient */ }
        }

        var draft = bookingService.createDraft(
                patient,
                request.getDoctorId(),
                request.getPreferredDate(),
                request.getPreferredTime(),
                null); // conversation linkage is optional here

        AiChatResponse resp = new AiChatResponse();
        resp.setDraftId(draft.getDraftId());
        resp.setRequiresConfirmation(true);
        resp.setActionType("CONFIRM_BOOKING");
        resp.setReplyText("Your booking details have been saved. Please confirm to complete the appointment.");

        return ResponseEntity.ok(ApiResponse.success("Booking draft created", resp));
    }

    // ─────────────────────────────── Helper ──────────────────────────────────

    private Patient resolvePatient(String username) {
        User user = userRepository.findByUserName(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "userName", username));
        return patientRepository.findByUserUserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Patient profile not found for user: " + username));
    }
}
