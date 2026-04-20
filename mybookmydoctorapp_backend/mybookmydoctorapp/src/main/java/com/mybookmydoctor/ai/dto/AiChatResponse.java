package com.mybookmydoctor.ai.dto;

import java.util.List;

/**
 * Structured response returned by all AI endpoints.
 * The frontend should key on {@code actionType} to decide which UI widgets to render.
 */
public class AiChatResponse {

    private int     conversationId;

    /* ── core reply ── */
    private String  replyText;

    /**
     * High-level intent extracted from the user's message.
     * Values: BOOK | CANCEL | RESCHEDULE | SEARCH | TRIAGE | GREETING | UNKNOWN
     */
    private String  intent;

    /**
     * What the frontend should render next.
     * Values: NONE | SHOW_DOCTORS | SHOW_SLOTS | CONFIRM_BOOKING |
     *         CONFIRM_CANCEL | CONFIRM_RESCHEDULE | FOLLOW_UP | TRIAGE_RESULT
     */
    private String  actionType;

    /* ── extracted booking entities ── */
    private String  extractedSpecialty;
    private String  extractedLocation;
    private String  extractedDate;       // ISO-8601 date string (YYYY-MM-DD)
    private String  extractedTime;       // HH:mm or null
    private String  extractedDoctorName;

    /* ── follow-up guidance ── */
    private List<String> followUpFields;    // fields still missing: specialty, location, date, time
    private String       followUpQuestion;  // next question to ask the user

    /* ── results ── */
    private List<AiDoctorDto> suggestedDoctors;
    private List<AiSlotDto>   suggestedSlots;
    private List<String>      suggestedSpecialties;  // for triage

    /* ── booking draft ── */
    private Integer draftId;             // populated when a draft is created
    private boolean requiresConfirmation;

    /* ── safety / triage ── */
    private boolean isUrgent;
    private String  safetyWarning;       // shown as a red banner when urgent

    public AiChatResponse() {}

    // ── Getters & Setters ─────────────────────────────────────────────────────

    public int getConversationId()                      { return conversationId; }
    public void setConversationId(int v)                { this.conversationId = v; }

    public String getReplyText()                        { return replyText; }
    public void setReplyText(String v)                  { this.replyText = v; }

    public String getIntent()                           { return intent; }
    public void setIntent(String v)                     { this.intent = v; }

    public String getActionType()                       { return actionType; }
    public void setActionType(String v)                 { this.actionType = v; }

    public String getExtractedSpecialty()               { return extractedSpecialty; }
    public void setExtractedSpecialty(String v)         { this.extractedSpecialty = v; }

    public String getExtractedLocation()                { return extractedLocation; }
    public void setExtractedLocation(String v)          { this.extractedLocation = v; }

    public String getExtractedDate()                    { return extractedDate; }
    public void setExtractedDate(String v)              { this.extractedDate = v; }

    public String getExtractedTime()                    { return extractedTime; }
    public void setExtractedTime(String v)              { this.extractedTime = v; }

    public String getExtractedDoctorName()              { return extractedDoctorName; }
    public void setExtractedDoctorName(String v)        { this.extractedDoctorName = v; }

    public List<String> getFollowUpFields()             { return followUpFields; }
    public void setFollowUpFields(List<String> v)       { this.followUpFields = v; }

    public String getFollowUpQuestion()                 { return followUpQuestion; }
    public void setFollowUpQuestion(String v)           { this.followUpQuestion = v; }

    public List<AiDoctorDto> getSuggestedDoctors()      { return suggestedDoctors; }
    public void setSuggestedDoctors(List<AiDoctorDto> v){ this.suggestedDoctors = v; }

    public List<AiSlotDto> getSuggestedSlots()          { return suggestedSlots; }
    public void setSuggestedSlots(List<AiSlotDto> v)    { this.suggestedSlots = v; }

    public List<String> getSuggestedSpecialties()       { return suggestedSpecialties; }
    public void setSuggestedSpecialties(List<String> v) { this.suggestedSpecialties = v; }

    public Integer getDraftId()                         { return draftId; }
    public void setDraftId(Integer v)                   { this.draftId = v; }

    public boolean isRequiresConfirmation()             { return requiresConfirmation; }
    public void setRequiresConfirmation(boolean v)      { this.requiresConfirmation = v; }

    public boolean isUrgent()                           { return isUrgent; }
    public void setUrgent(boolean v)                    { this.isUrgent = v; }

    public String getSafetyWarning()                    { return safetyWarning; }
    public void setSafetyWarning(String v)              { this.safetyWarning = v; }
}
