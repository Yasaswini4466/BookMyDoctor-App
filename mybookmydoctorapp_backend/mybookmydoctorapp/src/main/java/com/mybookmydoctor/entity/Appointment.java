package com.mybookmydoctor.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Objects;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int appointmentId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "patient_id", nullable = false)
    @NotNull(message = "Patient is required")
    private Patient patient;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "doctor_id", nullable = false)
    @NotNull(message = "Doctor is required")
    private Doctor doctor;

    @NotNull(message = "Appointment date is required")
    @Column(nullable = false)
    private LocalDate appointmentDate;

    private LocalTime appointmentTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "VARCHAR(20)")
    private AppointmentStatus appointmentStatus = AppointmentStatus.PENDING;

    @Column(length = 500)
    private String remark;

    public enum AppointmentStatus {
        PENDING, APPROVED, REJECTED, CANCELLED, COMPLETED, MISSED
    }

    public Appointment() {}

    public int getAppointmentId()                        { return appointmentId; }
    public void setAppointmentId(int v)                  { this.appointmentId = v; }

    public Patient getPatient()                          { return patient; }
    public void setPatient(Patient v)                    { this.patient = v; }

    public Doctor getDoctor()                            { return doctor; }
    public void setDoctor(Doctor v)                      { this.doctor = v; }

    public LocalDate getAppointmentDate()                { return appointmentDate; }
    public void setAppointmentDate(LocalDate v)          { this.appointmentDate = v; }

    public LocalTime getAppointmentTime()                { return appointmentTime; }
    public void setAppointmentTime(LocalTime v)          { this.appointmentTime = v; }

    public AppointmentStatus getAppointmentStatus()      { return appointmentStatus; }
    public void setAppointmentStatus(AppointmentStatus v){ this.appointmentStatus = v; }

    public String getRemark()                            { return remark; }
    public void setRemark(String v)                      { this.remark = v; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Appointment)) return false;
        Appointment a = (Appointment) o;
        return appointmentId == a.appointmentId;
    }

    @Override
    public int hashCode() { return Objects.hash(appointmentId); }

    @Override
    public String toString() {
        return "Appointment{appointmentId=" + appointmentId
                + ", appointmentDate=" + appointmentDate
                + ", appointmentStatus=" + appointmentStatus + "}";
    }

    /* ── Builder ── */
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private int               appointmentId;
        private Patient           patient;
        private Doctor            doctor;
        private LocalDate         appointmentDate;
        private LocalTime         appointmentTime;
        private AppointmentStatus appointmentStatus = AppointmentStatus.PENDING;
        private String            remark;

        public Builder appointmentId(int v)                    { this.appointmentId    = v; return this; }
        public Builder patient(Patient v)                      { this.patient          = v; return this; }
        public Builder doctor(Doctor v)                        { this.doctor           = v; return this; }
        public Builder appointmentDate(LocalDate v)            { this.appointmentDate  = v; return this; }
        public Builder appointmentTime(LocalTime v)            { this.appointmentTime  = v; return this; }
        public Builder appointmentStatus(AppointmentStatus v)  { this.appointmentStatus= v; return this; }
        public Builder remark(String v)                        { this.remark           = v; return this; }

        public Appointment build() {
            Appointment a = new Appointment();
            a.setAppointmentId(appointmentId);
            a.setPatient(patient);
            a.setDoctor(doctor);
            a.setAppointmentDate(appointmentDate);
            a.setAppointmentTime(appointmentTime);
            a.setDoctor(doctor);
            a.setAppointmentDate(appointmentDate);
            a.setAppointmentStatus(appointmentStatus);
            a.setRemark(remark);
            return a;
        }
    }
}
