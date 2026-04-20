package com.mybookmydoctor.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Objects;

@Entity
@Table(name = "availability_dates")
public class AvailabilityDates {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int availabilityId;

    @NotNull(message = "From date is required")
    @Column(nullable = false)
    private LocalDate fromDate;

    @NotNull(message = "End date is required")
    @Column(nullable = false)
    private LocalDate endDate;

    @NotNull(message = "Shift type is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ShiftType shiftType;

    @NotNull(message = "Start time is required")
    @Column(nullable = false)
    private LocalTime startTime;

    @NotNull(message = "End time is required")
    @Column(nullable = false)
    private LocalTime endTime;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    public enum ShiftType {
        MORNING_SHIFT,
        AFTERNOON_SHIFT,
        NIGHT_SHIFT
    }

    public AvailabilityDates() {}

    public int getAvailabilityId()               { return availabilityId; }
    public void setAvailabilityId(int v)         { this.availabilityId = v; }

    public LocalDate getFromDate()               { return fromDate; }
    public void setFromDate(LocalDate v)         { this.fromDate = v; }

    public LocalDate getEndDate()                { return endDate; }
    public void setEndDate(LocalDate v)          { this.endDate = v; }

    public ShiftType getShiftType()              { return shiftType; }
    public void setShiftType(ShiftType v)        { this.shiftType = v; }

    public LocalTime getStartTime()              { return startTime; }
    public void setStartTime(LocalTime v)        { this.startTime = v; }

    public LocalTime getEndTime()                { return endTime; }
    public void setEndTime(LocalTime v)          { this.endTime = v; }

    public Doctor getDoctor()                    { return doctor; }
    public void setDoctor(Doctor v)              { this.doctor = v; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof AvailabilityDates)) return false;
        AvailabilityDates a = (AvailabilityDates) o;
        return availabilityId == a.availabilityId;
    }

    @Override
    public int hashCode() { return Objects.hash(availabilityId); }

    @Override
    public String toString() {
        return "AvailabilityDates{availabilityId=" + availabilityId
                + ", fromDate=" + fromDate + ", endDate=" + endDate
                + ", shiftType=" + shiftType
                + ", startTime=" + startTime + ", endTime=" + endTime + "}";
    }

    /* ── Builder ── */
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private int       availabilityId;
        private LocalDate fromDate;
        private LocalDate endDate;
        private ShiftType shiftType;
        private LocalTime startTime;
        private LocalTime endTime;
        private Doctor    doctor;

        public Builder availabilityId(int v)     { this.availabilityId = v; return this; }
        public Builder fromDate(LocalDate v)     { this.fromDate       = v; return this; }
        public Builder endDate(LocalDate v)      { this.endDate        = v; return this; }
        public Builder shiftType(ShiftType v)    { this.shiftType      = v; return this; }
        public Builder startTime(LocalTime v)    { this.startTime      = v; return this; }
        public Builder endTime(LocalTime v)      { this.endTime        = v; return this; }
        public Builder doctor(Doctor v)          { this.doctor         = v; return this; }

        public AvailabilityDates build() {
            AvailabilityDates a = new AvailabilityDates();
            a.setAvailabilityId(availabilityId);
            a.setFromDate(fromDate);
            a.setEndDate(endDate);
            a.setShiftType(shiftType);
            a.setStartTime(startTime);
            a.setEndTime(endTime);
            a.setDoctor(doctor);
            return a;
        }
    }
}
