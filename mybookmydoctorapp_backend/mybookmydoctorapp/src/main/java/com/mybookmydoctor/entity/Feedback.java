package com.mybookmydoctor.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.util.Objects;

@Entity
@Table(name = "feedbacks")
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int feedbackId;

    @Min(value = 1, message = "Rating must be at least 1")
    @Max(value = 5, message = "Rating cannot exceed 5")
    @Column(nullable = false)
    private int rating;

    @Column(length = 1000)
    private String feedbackComment;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "patient_id", nullable = false)
    @NotNull(message = "Patient is required")
    private Patient patient;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "doctor_id", nullable = false)
    @NotNull(message = "Doctor is required")
    private Doctor doctor;

    public Feedback() {}

    public int getFeedbackId()               { return feedbackId; }
    public void setFeedbackId(int v)         { this.feedbackId = v; }

    public int getRating()                   { return rating; }
    public void setRating(int v)             { this.rating = v; }

    public String getFeedbackComment()       { return feedbackComment; }
    public void setFeedbackComment(String v) { this.feedbackComment = v; }

    public Patient getPatient()              { return patient; }
    public void setPatient(Patient v)        { this.patient = v; }

    public Doctor getDoctor()                { return doctor; }
    public void setDoctor(Doctor v)          { this.doctor = v; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Feedback)) return false;
        Feedback f = (Feedback) o;
        return feedbackId == f.feedbackId;
    }

    @Override
    public int hashCode() { return Objects.hash(feedbackId); }

    @Override
    public String toString() {
        return "Feedback{feedbackId=" + feedbackId + ", rating=" + rating + "}";
    }

    /* ── Builder ── */
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private int     feedbackId;
        private int     rating;
        private String  feedbackComment;
        private Patient patient;
        private Doctor  doctor;

        public Builder feedbackId(int v)          { this.feedbackId      = v; return this; }
        public Builder rating(int v)              { this.rating          = v; return this; }
        public Builder feedbackComment(String v)  { this.feedbackComment = v; return this; }
        public Builder patient(Patient v)         { this.patient         = v; return this; }
        public Builder doctor(Doctor v)           { this.doctor          = v; return this; }

        public Feedback build() {
            Feedback f = new Feedback();
            f.setFeedbackId(feedbackId);
            f.setRating(rating);
            f.setFeedbackComment(feedbackComment);
            f.setPatient(patient);
            f.setDoctor(doctor);
            return f;
        }
    }
}
