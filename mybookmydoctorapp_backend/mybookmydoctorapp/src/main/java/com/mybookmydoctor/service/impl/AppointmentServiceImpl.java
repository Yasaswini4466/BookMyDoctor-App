package com.mybookmydoctor.service.impl;

import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.exception.AppointmentException;
import com.mybookmydoctor.repository.IAppointmentRepository;
import com.mybookmydoctor.service.IAppointmentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AppointmentServiceImpl implements IAppointmentService {

    private static final Logger log = LoggerFactory.getLogger(AppointmentServiceImpl.class);

    private final IAppointmentRepository appointmentRepository;

    public AppointmentServiceImpl(IAppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.getAllAppointments();
    }

    @Override
    @Transactional(readOnly = true)
    public Appointment getAppointment(int appointmentId) {
        return appointmentRepository.getAppointment(appointmentId);
    }

    @Override
    @Transactional
    public Appointment addAppointment(Appointment app) {
        Appointment saved = appointmentRepository.addAppointment(app);
        log.info("Appointment booked: Patient={} Doctor={} Date={}",
                saved.getPatient().getPatientName(),
                saved.getDoctor().getDoctorName(),
                saved.getAppointmentDate());
        return saved;
    }

    @Override
    @Transactional
    public Appointment deleteAppointment(int appointmentId) {
        Appointment deleted = appointmentRepository.deleteAppointment(appointmentId);
        log.info("Appointment deleted: id={}", appointmentId);
        return deleted;
    }

    @Override
    @Transactional
    public Appointment updateAppointment(Appointment app) {
        Appointment existing = appointmentRepository.getAppointment(app.getAppointmentId());
        if (existing.getAppointmentStatus() == AppointmentStatus.APPROVED
                || existing.getAppointmentStatus() == AppointmentStatus.COMPLETED) {
            throw new AppointmentException("Cannot modify an appointment that is already " + existing.getAppointmentStatus());
        }
        if (app.getAppointmentDate() != null) {
            if (app.getAppointmentDate().isBefore(LocalDate.now())) {
                throw new AppointmentException("Appointment date cannot be in the past.");
            }
        }
        return appointmentRepository.updateAppointment(app);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Appointment> getAppointments(Doctor doc) {
        return appointmentRepository.getAppointments(doc);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Appointment> getAppointments(Patient patient) {
        return appointmentRepository.getAppointments(patient);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Appointment> getAppointments(LocalDate date) {
        return appointmentRepository.getAppointments(date);
    }

    @Override
    @Transactional
    public Appointment updateAppointmentStatus(int appointmentId, AppointmentStatus status, String remark) {
        Appointment existing = appointmentRepository.getAppointment(appointmentId);
        if (existing.getAppointmentStatus() == AppointmentStatus.COMPLETED) {
            throw new AppointmentException("Cannot change status of a completed appointment.");
        }
        if (existing.getAppointmentStatus() == AppointmentStatus.REJECTED && status != AppointmentStatus.PENDING) {
            throw new AppointmentException("A rejected appointment cannot be changed to " + status);
        }
        existing.setAppointmentStatus(status);
        if (remark != null && !remark.isBlank()) {
            existing.setRemark(remark);
        }
        Appointment updated = appointmentRepository.updateAppointment(existing);
        log.info("Appointment id={} status changed to {}", appointmentId, status);
        return updated;
    }
}
