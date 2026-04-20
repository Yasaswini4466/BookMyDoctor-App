package com.mybookmydoctor.dto;

import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import jakarta.validation.constraints.NotNull;

public class AppointmentStatusDto {

    @NotNull(message = "Status is required")
    private AppointmentStatus status;

    private String remark;

    public AppointmentStatusDto() {}

    public AppointmentStatusDto(AppointmentStatus status, String remark) {
        this.status = status;
        this.remark = remark;
    }

    public AppointmentStatus getStatus()    { return status; }
    public void setStatus(AppointmentStatus v) { this.status = v; }

    public String getRemark()              { return remark; }
    public void setRemark(String v)        { this.remark = v; }
}
