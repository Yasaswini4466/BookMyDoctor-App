package com.mybookmydoctor.repository.impl;

import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.exception.AppointmentException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.AppointmentRepository;
import com.mybookmydoctor.repository.AvailabilityDatesRepository;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.IAppointmentRepository;
import com.mybookmydoctor.repository.PatientRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public class AppointmentDaoImpl implements IAppointmentRepository {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AvailabilityDatesRepository availabilityRepository;

    public AppointmentDaoImpl(AppointmentRepository appointmentRepository,
                                     PatientRepository patientRepository,
                                     DoctorRepository doctorRepository,
                                     AvailabilityDatesRepository availabilityRepository) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.availabilityRepository = availabilityRepository;
    }

    @Override
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    @Override
    public Appointment getAppointment(int appointmentId) {
        return appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "appointmentId", appointmentId));
    }

    @Override
    public Appointment addAppointment(Appointment app) {
        Patient patient = patientRepository.findById(app.getPatient().getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", app.getPatient().getPatientId()));
        Doctor doctor = doctorRepository.findById(app.getDoctor().getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", app.getDoctor().getDoctorId()));

        if (app.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new AppointmentException("Appointment date cannot be in the past.");
        }

        List<AvailabilityDates> availableSlots =
                availabilityRepository.findByDoctorAndFromDateLessThanEqualAndEndDateGreaterThanEqual(
                        doctor, app.getAppointmentDate(), app.getAppointmentDate());
        if (availableSlots.isEmpty()) {
            throw new AppointmentException("Doctor " + doctor.getDoctorName()
                    + " is not available on " + app.getAppointmentDate());
        }

        List<Appointment> existing = appointmentRepository.findByDoctor(doctor);
        boolean alreadyBooked = existing.stream().anyMatch(a ->
                a.getPatient().getPatientId() == patient.getPatientId()
                        && a.getAppointmentDate().equals(app.getAppointmentDate())
                        && a.getAppointmentStatus() != AppointmentStatus.CANCELLED
                        && a.getAppointmentStatus() != AppointmentStatus.REJECTED);
        if (alreadyBooked) {
            throw new AppointmentException("You already have an appointment with this doctor on " + app.getAppointmentDate());
        }

        app.setPatient(patient);
        app.setDoctor(doctor);
        app.setAppointmentStatus(AppointmentStatus.PENDING);
        return appointmentRepository.save(app);
    }

    @Override
    public Appointment deleteAppointment(int appointmentId) {
        Appointment existing = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "appointmentId", appointmentId));
        if (existing.getAppointmentStatus() == AppointmentStatus.COMPLETED) {
            throw new AppointmentException("Completed appointments cannot be deleted.");
        }
        appointmentRepository.delete(existing);
        return existing;
    }

    @Override
    public Appointment updateAppointment(Appointment app) {
        Appointment existing = appointmentRepository.findById(app.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "appointmentId", app.getAppointmentId()));
        if (app.getAppointmentDate() != null) {
            existing.setAppointmentDate(app.getAppointmentDate());
        }
        if (app.getAppointmentTime() != null) {
            existing.setAppointmentTime(app.getAppointmentTime());
        }
        if (app.getRemark() != null) {
            existing.setRemark(app.getRemark());
        }
        if (app.getAppointmentStatus() != null) {
            existing.setAppointmentStatus(app.getAppointmentStatus());
        }
        return appointmentRepository.save(existing);
    }

    @Override
    public List<Appointment> getAppointments(Doctor doc) {
        Doctor doctor = doctorRepository.findById(doc.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doc.getDoctorId()));
        return appointmentRepository.findByDoctor(doctor);
    }

    @Override
    public List<Appointment> getAppointments(LocalDate date) {
        return appointmentRepository.findByAppointmentDate(date);
    }

    @Override
    public List<Appointment> getAppointments(Patient patient) {
        Patient existing = patientRepository.findById(patient.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", patient.getPatientId()));
        return appointmentRepository.findByPatient(existing);
    }
}
