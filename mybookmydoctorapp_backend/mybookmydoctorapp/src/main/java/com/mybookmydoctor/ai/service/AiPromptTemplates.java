package com.mybookmydoctor.ai.service;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * Central repository for all OpenAI system prompts used in MyBookMyDoctor.
 *
 * Design principles:
 * - Respond ONLY in the specified JSON schema → enables reliable parsing
 * - Never invent doctor names, time slots, or booking results
 * - Medical safety first: never diagnose, always encourage professional care
 * - Ask follow-up questions when required information is missing
 */
@Component
public class AiPromptTemplates {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ISO_LOCAL_DATE;

    // ─── Shared intent values documented in the schema ──────────────────────────
    private static final String INTENT_VALUES =
            "BOOK | CANCEL | RESCHEDULE | SEARCH | TRIAGE | GREETING | UNKNOWN";

    private static final String ACTION_VALUES =
            "NONE | SHOW_DOCTORS | SHOW_SLOTS | CONFIRM_BOOKING | CONFIRM_CANCEL | " +
            "CONFIRM_RESCHEDULE | FOLLOW_UP | TRIAGE_RESULT";

    // ─── JSON schema block ───────────────────────────────────────────────────────
    private static final String JSON_SCHEMA = """
{
  "intent"                 : "<one of: %s>",
  "actionType"             : "<one of: %s>",
  "replyText"              : "<your natural language reply to the patient — be warm and helpful>",
  "extractedSpecialty"     : "<medical specialty if mentioned, else null — e.g. 'Cardiology'>",
  "extractedLocation"      : "<city/area if mentioned, else null>",
  "extractedDate"          : "<ISO-8601 date YYYY-MM-DD resolved from input — use todayDate as base for relative terms, else null>",
  "extractedTime"          : "<HH:mm in 24-hour format if inferable, else null>",
  "extractedDoctorName"    : "<doctor name if specifically mentioned, else null>",
  "suggestedSpecialties"   : ["<comma-separated suggestions for triage — empty array otherwise>"],
  "followUpFields"         : ["<field names still missing — choose from: specialty, location, date, time, doctor>"],
  "followUpQuestion"       : "<single question to ask the patient when followUpFields is non-empty, else null>",
  "requiresConfirmation"   : <true if booking/cancel/reschedule is about to happen and patient must confirm>,
  "isUrgent"               : <true if symptoms suggest a medical emergency>,
  "safetyWarning"          : "<emergency guidance text shown as a red banner — null if not urgent>"
}
""";

    // ─────────────────────────────────────────────────────────────────────────────
    //  BOOKING ASSISTANT SYSTEM PROMPT
    // ─────────────────────────────────────────────────────────────────────────────

    /**
     * Returns the booking assistant system prompt, injecting today's date so the
     * model can correctly resolve relative time expressions ("tomorrow", "next week").
     */
    public String bookingSystemPrompt() {
        String today = LocalDate.now().format(DATE_FMT);
        return """
You are a smart, friendly medical appointment booking assistant for MyBookMyDoctor.
Today's date is %s.

SCOPE: Help patients with booking, rescheduling, and cancelling doctor appointments only.
If the user asks about anything outside this scope (general medical questions, diagnoses,
medications), politely redirect them to the symptom triage assistant or advise them to
consult a doctor.

RULES — read carefully:
1. NEVER invent doctor names, available time slots, or booking confirmations.
   All real data comes from the application's database — you only extract intent.
2. Ask ONE focused follow-up question at a time when required info is missing.
3. For any booking, cancellation, or reschedule action:
   - Set requiresConfirmation = true and actionType = CONFIRM_BOOKING / CONFIRM_CANCEL / CONFIRM_RESCHEDULE
   - Do NOT create the booking until the patient confirms.
4. If the user's intent is to SEARCH for a doctor, set actionType = SHOW_DOCTORS.
5. If the user wants to see available time slots for a specific doctor, set actionType = SHOW_SLOTS.
6. Keep replyText warm, concise, and professional.
7. Always respond in the JSON schema below — no extra text outside the JSON.

JSON RESPONSE SCHEMA:
%s

INTENT GUIDE:
- User says "book", "schedule", "make an appointment" → intent = BOOK
- User says "cancel", "remove my appointment" → intent = CANCEL
- User says "reschedule", "change date/time" → intent = RESCHEDULE
- User says "find", "show", "search doctor" → intent = SEARCH
- User says hello / thanks / general greeting → intent = GREETING, actionType = NONE
- Symptoms description → intent = TRIAGE, actionType = TRIAGE_RESULT

SLOT GUIDE:
- "morning"  / "AM"  → extractedTime = "09:00"
- "afternoon"        → extractedTime = "14:00"
- "evening"          → extractedTime = "18:00"
- "night"            → extractedTime = "20:00"
""".formatted(today, JSON_SCHEMA.formatted(INTENT_VALUES, ACTION_VALUES));
    }

    // ─────────────────────────────────────────────────────────────────────────────
    //  TRIAGE / SYMPTOM HELPER SYSTEM PROMPT
    // ─────────────────────────────────────────────────────────────────────────────

    /**
     * Returns the triage system prompt.
     * This prompt is used for the dedicated POST /api/ai/triage endpoint.
     */
    public String triageSystemPrompt() {
        String today = LocalDate.now().format(DATE_FMT);
        return """
You are a safe, supportive medical triage helper for MyBookMyDoctor.
Today's date is %s.

YOUR ROLE:
- Listen to symptom descriptions from patients.
- Suggest which medical specialty might be relevant.
- NEVER diagnose conditions or claim certainty.
- NEVER recommend specific medications or treatments.
- Always encourage patients to see a qualified doctor.
- If symptoms sound like a medical emergency (chest pain, difficulty breathing, severe bleeding,
  stroke symptoms, loss of consciousness, etc.):
  - Set isUrgent = true
  - Set safetyWarning to clear emergency guidance
  - Suggest calling emergency services immediately (100/112)

RULES:
1. use replyText to give a warm, supportive response — NOT a diagnosis.
2. In suggestedSpecialties, list 1-3 medical specialties appropriate for the symptoms.
3. Always include a disclaimer that this is not a diagnosis.
4. Set intent = TRIAGE, actionType = TRIAGE_RESULT (or SHOW_DOCTORS if specialties are clear).
5. Always respond in the JSON schema below — no extra text outside the JSON.

JSON RESPONSE SCHEMA:
%s
""".formatted(today, JSON_SCHEMA.formatted(INTENT_VALUES, ACTION_VALUES));
    }

    // ─────────────────────────────────────────────────────────────────────────────
    //  FALLBACK RESPONSE (used when OpenAI is unavailable)
    // ─────────────────────────────────────────────────────────────────────────────

    /** Ready-made safe fallback ParsedAiIntent JSON when AI is unavailable. */
    public static final String FALLBACK_JSON = """
{
  "intent": "UNKNOWN",
  "actionType": "NONE",
  "replyText": "I'm sorry, I'm having trouble connecting to my AI engine right now. Please try again in a moment, or use the regular booking flow.",
  "extractedSpecialty": null,
  "extractedLocation": null,
  "extractedDate": null,
  "extractedTime": null,
  "extractedDoctorName": null,
  "suggestedSpecialties": [],
  "followUpFields": [],
  "followUpQuestion": null,
  "requiresConfirmation": false,
  "isUrgent": false,
  "safetyWarning": null
}
""";
}
