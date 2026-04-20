package com.mybookmydoctor.ai.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.mybookmydoctor.entity.Patient;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Persists an AI chat session belonging to a patient.
 * Each conversation can be in BOOKING or TRIAGE mode.
 */
@Entity
@Table(name = "ai_conversations")
public class AiConversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int conversationId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @Column(nullable = false, length = 200)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ConversationMode mode;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @JsonIgnore
    @OneToMany(mappedBy = "conversation", cascade = CascadeType.ALL,
               fetch = FetchType.LAZY, orphanRemoval = true)
    @OrderBy("createdAt ASC")
    private List<AiMessage> messages = new ArrayList<>();

    public enum ConversationMode {
        BOOKING, TRIAGE, GENERAL
    }

    public AiConversation() {}

    public int getConversationId()                  { return conversationId; }
    public void setConversationId(int v)            { this.conversationId = v; }

    public Patient getPatient()                     { return patient; }
    public void setPatient(Patient v)               { this.patient = v; }

    public String getTitle()                        { return title; }
    public void setTitle(String v)                  { this.title = v; }

    public ConversationMode getMode()               { return mode; }
    public void setMode(ConversationMode v)         { this.mode = v; }

    public LocalDateTime getCreatedAt()             { return createdAt; }
    public void setCreatedAt(LocalDateTime v)       { this.createdAt = v; }

    public LocalDateTime getUpdatedAt()             { return updatedAt; }
    public void setUpdatedAt(LocalDateTime v)       { this.updatedAt = v; }

    public List<AiMessage> getMessages()            { return messages; }
    public void setMessages(List<AiMessage> v)      { this.messages = v; }
}
