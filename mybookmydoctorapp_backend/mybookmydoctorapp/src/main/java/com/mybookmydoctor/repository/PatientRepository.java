package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Integer> {
    Optional<Patient> findByEmail(String email);
    Optional<Patient> findByMobileNo(String mobileNo);
    boolean existsByEmail(String email);
    boolean existsByMobileNo(String mobileNo);

    /** Used by AI service to resolve the authenticated patient from JWT username → User → Patient. */
    Optional<Patient> findByUserUserId(int userId);

    @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.doctor = :doctor")
    List<Patient> findPatientsByDoctor(@Param("doctor") Doctor doctor);

    @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.appointmentDate = :date")
    List<Patient> findPatientsByAppointmentDate(@Param("date") LocalDate date);

    /** Monthly patient registration counts (for admin growth chart) */
    @Query("""
        SELECT FUNCTION('YEAR', p.createdAt),
               FUNCTION('MONTH', p.createdAt),
               COUNT(p)
        FROM Patient p
        WHERE p.createdAt >= :from
        GROUP BY FUNCTION('YEAR', p.createdAt),
                 FUNCTION('MONTH', p.createdAt)
        ORDER BY FUNCTION('YEAR', p.createdAt),
                 FUNCTION('MONTH', p.createdAt)
    """)
    List<Object[]> countMonthlyRegistrations(@Param("from") LocalDateTime from);
}
