package com.mybookmydoctor.ai.dto;

import java.time.LocalDateTime;

/** Summary shown in the conversation history list (GET /api/ai/history). */
public class ConversationSummaryDto {

    private int           conversationId;
    private String        title;
    private String        mode;
    private int           messageCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ConversationSummaryDto() {}

    public ConversationSummaryDto(int conversationId, String title, String mode,
                                  int messageCount,
                                  LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.conversationId = conversationId;
        this.title          = title;
        this.mode           = mode;
        this.messageCount   = messageCount;
        this.createdAt      = createdAt;
        this.updatedAt      = updatedAt;
    }

    public int getConversationId()              { return conversationId; }
    public void setConversationId(int v)        { this.conversationId = v; }

    public String getTitle()                    { return title; }
    public void setTitle(String v)              { this.title = v; }

    public String getMode()                     { return mode; }
    public void setMode(String v)               { this.mode = v; }

    public int getMessageCount()                { return messageCount; }
    public void setMessageCount(int v)          { this.messageCount = v; }

    public LocalDateTime getCreatedAt()         { return createdAt; }
    public void setCreatedAt(LocalDateTime v)   { this.createdAt = v; }

    public LocalDateTime getUpdatedAt()         { return updatedAt; }
    public void setUpdatedAt(LocalDateTime v)   { this.updatedAt = v; }
}
