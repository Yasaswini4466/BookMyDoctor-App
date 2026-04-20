package com.mybookmydoctor.ai.repository;

import com.mybookmydoctor.ai.entity.AiConversation;
import com.mybookmydoctor.ai.entity.AiMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiMessageRepository extends JpaRepository<AiMessage, Integer> {

    List<AiMessage> findByConversationOrderByCreatedAtAsc(AiConversation conversation);

    /** Return the most recent N messages for context window trimming. */
    List<AiMessage> findTop20ByConversationOrderByCreatedAtDesc(AiConversation conversation);

    long countByConversation(AiConversation conversation);
}
