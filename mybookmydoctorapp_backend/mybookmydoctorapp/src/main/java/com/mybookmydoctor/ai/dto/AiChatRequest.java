package com.mybookmydoctor.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Incoming request body for POST /api/ai/chat and POST /api/ai/triage.
 */
public class AiChatRequest {

    /** null = start a new conversation; otherwise continues an existing one. */
    private Integer conversationId;

    @NotBlank(message = "Message must not be blank")
    @Size(max = 2000, message = "Message must not exceed 2000 characters")
    private String message;

    /**
     * Optional hint: "BOOKING" or "TRIAGE".
     * If omitted, the AI will infer it from the message content.
     */
    private String mode;

    public AiChatRequest() {}

    public Integer getConversationId()          { return conversationId; }
    public void setConversationId(Integer v)    { this.conversationId = v; }

    public String getMessage()                  { return message; }
    public void setMessage(String v)            { this.message = v; }

    public String getMode()                     { return mode; }
    public void setMode(String v)               { this.mode = v; }
}
