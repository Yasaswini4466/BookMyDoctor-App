package com.mybookmydoctor.ai.repository;

import com.mybookmydoctor.ai.entity.AppointmentDraft;
import com.mybookmydoctor.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentDraftRepository extends JpaRepository<AppointmentDraft, Integer> {

    Optional<AppointmentDraft> findByDraftIdAndPatient(int draftId, Patient patient);

    List<AppointmentDraft> findByPatientAndStatus(Patient patient, AppointmentDraft.DraftStatus status);

    /** Expire stale drafts (service-layer call). */
    List<AppointmentDraft> findByStatus(AppointmentDraft.DraftStatus status);
}
