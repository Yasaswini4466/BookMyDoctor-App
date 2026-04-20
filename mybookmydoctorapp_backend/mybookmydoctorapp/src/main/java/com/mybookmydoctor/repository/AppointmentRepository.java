package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Integer> {
    List<Appointment> findByDoctor(Doctor doctor);
    List<Appointment> findByAppointmentDate(LocalDate date);
    List<Appointment> findByPatient(Patient patient);
    List<Appointment> findByDoctorAndAppointmentDate(Doctor doctor, LocalDate date);
    long countByDoctorAndAppointmentStatus(Doctor doctor, Appointment.AppointmentStatus status);
    long countByPatientAndAppointmentStatus(Patient patient, Appointment.AppointmentStatus status);
    long countByPatientAndDoctorAndAppointmentStatus(Patient patient, Doctor doctor, Appointment.AppointmentStatus status);
    long countByPatient(Patient patient);
    long countByDoctor(Doctor doctor);
    long countByAppointmentStatus(Appointment.AppointmentStatus status);

    // ── No-show scheduler ──
    @Query("""
        SELECT a FROM Appointment a
        WHERE a.appointmentStatus = :status
          AND (
                a.appointmentDate < :today
                OR (a.appointmentDate = :today AND a.appointmentTime <= :cutoffTime)
              )
    """)
    List<Appointment> findMissedCandidates(
            @Param("status")      Appointment.AppointmentStatus status,
            @Param("today")       LocalDate today,
            @Param("cutoffTime")  LocalTime cutoffTime
    );

    // ── Patient dashboard ──

    /** Next upcoming APPROVED appointment for a patient */
    @Query("""
        SELECT a FROM Appointment a
        WHERE a.patient = :patient
          AND a.appointmentStatus = 'APPROVED'
          AND a.appointmentDate >= :today
        ORDER BY a.appointmentDate ASC, a.appointmentTime ASC
    """)
    List<Appointment> findUpcomingByPatient(
            @Param("patient") Patient patient,
            @Param("today")   LocalDate today,
            Pageable pageable
    );

    /** Appointments per day in a date range (for history chart) */
    @Query("""
        SELECT a.appointmentDate, COUNT(a)
        FROM Appointment a
        WHERE a.patient = :patient
          AND a.appointmentDate >= :from
          AND a.appointmentDate <= :to
        GROUP BY a.appointmentDate
        ORDER BY a.appointmentDate ASC
    """)
    List<Object[]> countByPatientPerDay(
            @Param("patient") Patient patient,
            @Param("from")    LocalDate from,
            @Param("to")      LocalDate to
    );

    /** Latest appointments for a patient (to derive recent doctors) */
    List<Appointment> findByPatientOrderByAppointmentDateDesc(Patient patient);

    /** Completed appointments with no existing feedback for the same patient-doctor */
    @Query("""
        SELECT a FROM Appointment a
        WHERE a.patient = :patient
          AND a.appointmentStatus = 'COMPLETED'
          AND NOT EXISTS (
              SELECT f FROM Feedback f
              WHERE f.patient = a.patient AND f.doctor = a.doctor
          )
    """)
    List<Appointment> findCompletedWithoutFeedbackByPatient(@Param("patient") Patient patient);

    /** Appointments count in a date range for a patient (monthly summary) */
    @Query("""
        SELECT COUNT(a) FROM Appointment a
        WHERE a.patient = :patient
          AND a.appointmentDate >= :from
          AND a.appointmentDate <= :to
    """)
    long countByPatientAndDateRange(
            @Param("patient") Patient patient,
            @Param("from")    LocalDate from,
            @Param("to")      LocalDate to
    );

    /** Most visited specialty by a patient */
    @Query("""
        SELECT a.doctor.speciality, COUNT(a)
        FROM Appointment a
        WHERE a.patient = :patient
        GROUP BY a.doctor.speciality
        ORDER BY COUNT(a) DESC
    """)
    List<Object[]> findMostVisitedSpecialtyByPatient(@Param("patient") Patient patient, Pageable pageable);

    // ── Doctor dashboard ──

    /** Today's appointments for a doctor */
    @Query("""
        SELECT a FROM Appointment a
        WHERE a.doctor = :doctor
          AND a.appointmentDate = :today
        ORDER BY a.appointmentTime ASC
    """)
    List<Appointment> findTodayByDoctor(
            @Param("doctor") Doctor doctor,
            @Param("today")  LocalDate today
    );

    /** Appointment counts per day for a doctor (weekly trend) */
    @Query("""
        SELECT a.appointmentDate, COUNT(a)
        FROM Appointment a
        WHERE a.doctor = :doctor
          AND a.appointmentDate >= :from
          AND a.appointmentDate <= :to
        GROUP BY a.appointmentDate
        ORDER BY a.appointmentDate ASC
    """)
    List<Object[]> countByDoctorPerDay(
            @Param("doctor") Doctor doctor,
            @Param("from")   LocalDate from,
            @Param("to")     LocalDate to
    );

    /** Pending appointment requests for a doctor */
    @Query("""
        SELECT a FROM Appointment a
        WHERE a.doctor = :doctor
          AND a.appointmentStatus = 'PENDING'
        ORDER BY a.appointmentDate ASC, a.appointmentTime ASC
    """)
    List<Appointment> findPendingByDoctor(@Param("doctor") Doctor doctor);

    // ── Admin insights ──

    /** Top N doctors by total appointment count */
    @Query("""
        SELECT a.doctor, COUNT(a)
        FROM Appointment a
        GROUP BY a.doctor
        ORDER BY COUNT(a) DESC
    """)
    List<Object[]> findTopDoctors(Pageable pageable);

    /** Appointment count grouped by specialty */
    @Query("""
        SELECT a.doctor.speciality, COUNT(a)
        FROM Appointment a
        GROUP BY a.doctor.speciality
        ORDER BY COUNT(a) DESC
    """)
    List<Object[]> countBySpecialty(Pageable pageable);

    /** Monthly appointment counts (for growth chart) */
    @Query("""
        SELECT FUNCTION('YEAR', a.appointmentDate),
               FUNCTION('MONTH', a.appointmentDate),
               COUNT(a)
        FROM Appointment a
        WHERE a.appointmentDate >= :from
        GROUP BY FUNCTION('YEAR', a.appointmentDate),
                 FUNCTION('MONTH', a.appointmentDate)
        ORDER BY FUNCTION('YEAR', a.appointmentDate),
                 FUNCTION('MONTH', a.appointmentDate)
    """)
    List<Object[]> countMonthlyFromDate(@Param("from") LocalDate from);

    /** Count appointments in a date range (for alerts) */
    @Query("""
        SELECT COUNT(a) FROM Appointment a
        WHERE a.appointmentStatus = :status
          AND a.appointmentDate >= :from
          AND a.appointmentDate <= :to
    """)
    long countByStatusAndDateRange(
            @Param("status") Appointment.AppointmentStatus status,
            @Param("from")   LocalDate from,
            @Param("to")     LocalDate to
    );
}
