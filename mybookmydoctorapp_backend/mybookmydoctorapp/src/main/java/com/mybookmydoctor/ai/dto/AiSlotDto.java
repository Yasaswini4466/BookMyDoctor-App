package com.mybookmydoctor.ai.dto;

import java.time.LocalDate;
import java.time.LocalTime;

/** Slot card for the frontend's slot-selection UI. */
public class AiSlotDto {

    private int       doctorId;
    private String    doctorName;
    private String    hospitalName;
    private LocalDate date;
    private LocalTime startTime;
    private LocalTime endTime;
    private String    shiftType;      // MORNING_SHIFT | AFTERNOON_SHIFT | NIGHT_SHIFT

    public AiSlotDto() {}

    public AiSlotDto(int doctorId, String doctorName, String hospitalName,
                     LocalDate date, LocalTime startTime, LocalTime endTime,
                     String shiftType) {
        this.doctorId     = doctorId;
        this.doctorName   = doctorName;
        this.hospitalName = hospitalName;
        this.date         = date;
        this.startTime    = startTime;
        this.endTime      = endTime;
        this.shiftType    = shiftType;
    }

    public int getDoctorId()                { return doctorId; }
    public void setDoctorId(int v)          { this.doctorId = v; }

    public String getDoctorName()           { return doctorName; }
    public void setDoctorName(String v)     { this.doctorName = v; }

    public String getHospitalName()         { return hospitalName; }
    public void setHospitalName(String v)   { this.hospitalName = v; }

    public LocalDate getDate()              { return date; }
    public void setDate(LocalDate v)        { this.date = v; }

    public LocalTime getStartTime()         { return startTime; }
    public void setStartTime(LocalTime v)   { this.startTime = v; }

    public LocalTime getEndTime()           { return endTime; }
    public void setEndTime(LocalTime v)     { this.endTime = v; }

    public String getShiftType()            { return shiftType; }
    public void setShiftType(String v)      { this.shiftType = v; }
}
