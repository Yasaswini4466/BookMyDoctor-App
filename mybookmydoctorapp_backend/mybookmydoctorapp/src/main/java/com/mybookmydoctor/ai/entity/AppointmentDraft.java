package com.mybookmydoctor.ai.entity;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Staging record created when the AI collects all booking information
 * but before the patient gives explicit confirmation.
 * Converts to an actual Appointment upon confirmation.
 */
@Entity
@Table(name = "appointment_drafts")
public class AppointmentDraft {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int draftId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conversation_id")
    private AiConversation conversation;

    @Column(nullable = false)
    private LocalDate preferredDate;

    private LocalTime preferredTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DraftStatus status;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum DraftStatus {
        PENDING_CONFIRMATION, CONFIRMED, CANCELLED, EXPIRED
    }

    public AppointmentDraft() {}

    public int getDraftId()                             { return draftId; }
    public void setDraftId(int v)                       { this.draftId = v; }

    public Patient getPatient()                         { return patient; }
    public void setPatient(Patient v)                   { this.patient = v; }

    public Doctor getDoctor()                           { return doctor; }
    public void setDoctor(Doctor v)                     { this.doctor = v; }

    public AiConversation getConversation()             { return conversation; }
    public void setConversation(AiConversation v)       { this.conversation = v; }

    public LocalDate getPreferredDate()                 { return preferredDate; }
    public void setPreferredDate(LocalDate v)           { this.preferredDate = v; }

    public LocalTime getPreferredTime()                 { return preferredTime; }
    public void setPreferredTime(LocalTime v)           { this.preferredTime = v; }

    public DraftStatus getStatus()                      { return status; }
    public void setStatus(DraftStatus v)                { this.status = v; }

    public LocalDateTime getCreatedAt()                 { return createdAt; }
    public void setCreatedAt(LocalDateTime v)           { this.createdAt = v; }

    public LocalDateTime getUpdatedAt()                 { return updatedAt; }
    public void setUpdatedAt(LocalDateTime v)           { this.updatedAt = v; }
}
