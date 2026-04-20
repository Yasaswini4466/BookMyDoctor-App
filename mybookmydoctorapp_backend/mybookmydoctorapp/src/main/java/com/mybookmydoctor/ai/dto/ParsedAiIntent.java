package com.mybookmydoctor.ai.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.ArrayList;
import java.util.List;

/**
 * Internal DTO: maps the raw JSON that OpenAI returns.
 * Jackson deserialises the model's response string into this class.
 * Unknown JSON fields are ignored to be forward-compatible.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class ParsedAiIntent {

    private String intent       = "UNKNOWN";
    private String actionType   = "NONE";
    private String replyText    = "";

    private String extractedSpecialty;
    private String extractedLocation;
    private String extractedDate;
    private String extractedTime;
    private String extractedDoctorName;

    private List<String> suggestedSpecialties = new ArrayList<>();
    private List<String> followUpFields       = new ArrayList<>();
    private String       followUpQuestion;

    private boolean requiresConfirmation;

    @JsonProperty("isUrgent")
    private boolean urgent;

    private String safetyWarning;

    public ParsedAiIntent() {}

    // ── Getters & Setters ─────────────────────────────────────────

    public String getIntent()                           { return intent; }
    public void setIntent(String v)                     { this.intent = v; }

    public String getActionType()                       { return actionType; }
    public void setActionType(String v)                 { this.actionType = v; }

    public String getReplyText()                        { return replyText; }
    public void setReplyText(String v)                  { this.replyText = v; }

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

    public List<String> getSuggestedSpecialties()       { return suggestedSpecialties; }
    public void setSuggestedSpecialties(List<String> v) { this.suggestedSpecialties = v; }

    public List<String> getFollowUpFields()             { return followUpFields; }
    public void setFollowUpFields(List<String> v)       { this.followUpFields = v; }

    public String getFollowUpQuestion()                 { return followUpQuestion; }
    public void setFollowUpQuestion(String v)           { this.followUpQuestion = v; }

    public boolean isRequiresConfirmation()             { return requiresConfirmation; }
    public void setRequiresConfirmation(boolean v)      { this.requiresConfirmation = v; }

    public boolean isUrgent()                           { return urgent; }
    public void setUrgent(boolean v)                    { this.urgent = v; }

    public String getSafetyWarning()                    { return safetyWarning; }
    public void setSafetyWarning(String v)              { this.safetyWarning = v; }
}
