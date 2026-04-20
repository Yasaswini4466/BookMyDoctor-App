package com.mybookmydoctor.ai.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * A single message (user or assistant) within an AiConversation.
 * structuredData stores the raw JSON payload returned by the AI for assistant messages.
 */
@Entity
@Table(name = "ai_messages")
public class AiMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int messageId;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conversation_id", nullable = false)
    private AiConversation conversation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MessageRole role;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    /** Raw JSON of ParsedAiIntent — stored for assistant messages only. */
    @Column(columnDefinition = "TEXT")
    private String structuredData;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public enum MessageRole {
        USER, ASSISTANT
    }

    public AiMessage() {}

    public int getMessageId()                       { return messageId; }
    public void setMessageId(int v)                 { this.messageId = v; }

    public AiConversation getConversation()         { return conversation; }
    public void setConversation(AiConversation v)   { this.conversation = v; }

    public MessageRole getRole()                    { return role; }
    public void setRole(MessageRole v)              { this.role = v; }

    public String getContent()                      { return content; }
    public void setContent(String v)                { this.content = v; }

    public String getStructuredData()               { return structuredData; }
    public void setStructuredData(String v)         { this.structuredData = v; }

    public LocalDateTime getCreatedAt()             { return createdAt; }
    public void setCreatedAt(LocalDateTime v)       { this.createdAt = v; }
}
