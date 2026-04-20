package com.mybookmydoctor.ai.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/** Body for POST /api/ai/booking/confirm — finalises an AppointmentDraft. */
public class BookingConfirmRequest {

    @NotNull(message = "draftId is required")
    @Positive(message = "draftId must be positive")
    private Integer draftId;

    public BookingConfirmRequest() {}

    public Integer getDraftId()         { return draftId; }
    public void setDraftId(Integer v)   { this.draftId = v; }
}
