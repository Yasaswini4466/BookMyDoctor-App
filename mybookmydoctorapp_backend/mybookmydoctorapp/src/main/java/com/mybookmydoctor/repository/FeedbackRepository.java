package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Feedback;
import com.mybookmydoctor.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Integer> {
    List<Feedback> findByDoctor(Doctor doctor);
    List<Feedback> findByPatientAndDoctor(Patient patient, Doctor doctor);
    long countByPatientAndDoctor(Patient patient, Doctor doctor);
    List<Feedback> findByPatient(Patient patient);
    long countByDoctor(Doctor doctor);

    @Query("SELECT COALESCE(AVG(f.rating), 0) FROM Feedback f WHERE f.doctor = :doctor")
    double findAverageRatingByDoctor(@Param("doctor") Doctor doctor);
}
