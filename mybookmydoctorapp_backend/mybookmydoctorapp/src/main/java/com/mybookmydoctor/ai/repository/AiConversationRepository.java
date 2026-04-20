package com.mybookmydoctor.ai.repository;

import com.mybookmydoctor.ai.entity.AiConversation;
import com.mybookmydoctor.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AiConversationRepository extends JpaRepository<AiConversation, Integer> {

    List<AiConversation> findByPatientOrderByUpdatedAtDesc(Patient patient);

    Optional<AiConversation> findByConversationIdAndPatient(int conversationId, Patient patient);

    long countByPatient(Patient patient);
}
