package com.mybookmydoctor.ai.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/** Body for POST /api/ai/actions/get-slots. */
public class GetSlotsRequest {

    @NotNull(message = "doctorId is required")
    @Positive(message = "doctorId must be positive")
    private Integer doctorId;

    /** ISO-8601 date string, e.g. "2026-04-17". If null, returns next 7 days of availability. */
    private String preferredDate;

    public GetSlotsRequest() {}

    public Integer getDoctorId()            { return doctorId; }
    public void setDoctorId(Integer v)      { this.doctorId = v; }

    public String getPreferredDate()        { return preferredDate; }
    public void setPreferredDate(String v)  { this.preferredDate = v; }
}
