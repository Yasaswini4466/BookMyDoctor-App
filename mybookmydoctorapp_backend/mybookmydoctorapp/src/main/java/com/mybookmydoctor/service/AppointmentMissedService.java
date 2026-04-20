package com.mybookmydoctor.service;

import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.repository.AppointmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AppointmentMissedService {

    private static final Logger log = LoggerFactory.getLogger(AppointmentMissedService.class);
    private static final int GRACE_PERIOD_MINUTES = 15;

    private final AppointmentRepository appointmentRepository;
    private final EmailService emailService;

    public AppointmentMissedService(AppointmentRepository appointmentRepository,
                                    EmailService emailService) {
        this.appointmentRepository = appointmentRepository;
        this.emailService          = emailService;
    }

    /**
     * Runs every 10 minutes.
     * Step 1 (transactional): marks APPROVED past-due appointments as MISSED and commits.
     * Step 2 (non-transactional): sends notification emails so slow SMTP never holds a DB connection.
     */
    @Scheduled(cron = "0 */10 * * * *")
    public void markMissedAppointments() {
        List<Appointment> marked = markMissedInTransaction();
        if (marked.isEmpty()) return;

        log.info("Sending missed-appointment emails for {} appointment(s)", marked.size());
        for (Appointment appointment : marked) {
            try {
                emailService.sendMissedAppointmentEmail(
                        appointment.getPatient().getEmail(),
                        appointment.getPatient().getPatientName(),
                        appointment.getDoctor().getDoctorName(),
                        appointment.getAppointmentDate(),
                        appointment.getAppointmentTime()
                );
            } catch (Exception e) {
                log.error("Could not send missed-appointment email for appointment id={}: {}",
                        appointment.getAppointmentId(), e.getMessage());
            }
        }
    }

    /**
     * Separate @Transactional method so it commits BEFORE email sending starts.
     * Returns a detached snapshot list safe to read after the transaction closes.
     */
    @Transactional
    public List<Appointment> markMissedInTransaction() {
        LocalDate today      = LocalDate.now();
        LocalTime cutoffTime = LocalTime.now().minusMinutes(GRACE_PERIOD_MINUTES);

        List<Appointment> candidates = appointmentRepository.findMissedCandidates(
                Appointment.AppointmentStatus.APPROVED, today, cutoffTime);

        if (candidates.isEmpty()) return List.of();

        log.info("No-show check: {} appointment(s) to mark as MISSED", candidates.size());

        List<Appointment> saved = new ArrayList<>();
        for (Appointment appointment : candidates) {
            appointment.setAppointmentStatus(Appointment.AppointmentStatus.MISSED);
            appointment.setRemark("Patient did not attend the appointment.");
            saved.add(appointmentRepository.save(appointment));
        }
        log.info("Marked {} appointment(s) as MISSED", saved.size());
        return saved;
    }
}
