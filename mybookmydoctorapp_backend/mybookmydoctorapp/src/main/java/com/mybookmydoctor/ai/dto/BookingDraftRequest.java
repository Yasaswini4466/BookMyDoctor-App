package com.mybookmydoctor.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/** Body for POST /api/ai/actions/create-booking-draft. */
public class BookingDraftRequest {

    @NotNull(message = "doctorId is required")
    @Positive(message = "doctorId must be positive")
    private Integer doctorId;

    @NotBlank(message = "preferredDate is required")
    private String preferredDate;   // ISO-8601

    private String preferredTime;   // HH:mm, optional

    /** Tie draft to the current conversation. */
    private Integer conversationId;

    public BookingDraftRequest() {}

    public Integer getDoctorId()            { return doctorId; }
    public void setDoctorId(Integer v)      { this.doctorId = v; }

    public String getPreferredDate()        { return preferredDate; }
    public void setPreferredDate(String v)  { this.preferredDate = v; }

    public String getPreferredTime()        { return preferredTime; }
    public void setPreferredTime(String v)  { this.preferredTime = v; }

    public Integer getConversationId()      { return conversationId; }
    public void setConversationId(Integer v){ this.conversationId = v; }
}
