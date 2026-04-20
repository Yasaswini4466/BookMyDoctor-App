package com.mybookmydoctor.repository.impl;

import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Feedback;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.exception.AppointmentException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.AppointmentRepository;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.FeedbackRepository;
import com.mybookmydoctor.repository.IFeedbackRepository;
import com.mybookmydoctor.repository.PatientRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class FeedbackDaoImpl implements IFeedbackRepository {

    private final FeedbackRepository feedbackRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;

    public FeedbackDaoImpl(FeedbackRepository feedbackRepository,
                                  PatientRepository patientRepository,
                                  DoctorRepository doctorRepository,
                                  AppointmentRepository appointmentRepository) {
        this.feedbackRepository = feedbackRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Override
    public Feedback addFeedback(Feedback fbd) {
        Patient patient = patientRepository.findById(fbd.getPatient().getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", fbd.getPatient().getPatientId()));
        Doctor doctor = doctorRepository.findById(fbd.getDoctor().getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", fbd.getDoctor().getDoctorId()));

        // Count completed appointments for this patient-doctor pair
        long completedVisits = appointmentRepository.countByPatientAndDoctorAndAppointmentStatus(
                patient, doctor, AppointmentStatus.COMPLETED);
        if (completedVisits == 0) {
            throw new AppointmentException(
                    "You can only give feedback after a completed appointment with this doctor.");
        }

        // Allow one feedback per completed visit
        long existingFeedbacks = feedbackRepository.countByPatientAndDoctor(patient, doctor);
        if (existingFeedbacks >= completedVisits) {
            throw new AppointmentException(
                    "You have already submitted " + existingFeedbacks + " feedback(s) for Dr. "
                    + doctor.getDoctorName() + ". You are allowed " + completedVisits
                    + " feedback(s) based on your completed visit(s).");
        }

        fbd.setPatient(patient);
        fbd.setDoctor(doctor);
        return feedbackRepository.save(fbd);
    }

    @Override
    public int[] getFeedbackSlots(int patientId, int doctorId) {
        Patient patient = patientRepository.findById(patientId).orElse(null);
        Doctor doctor  = doctorRepository.findById(doctorId).orElse(null);
        if (patient == null || doctor == null) return new int[]{0, 0};
        long completed = appointmentRepository.countByPatientAndDoctorAndAppointmentStatus(
                patient, doctor, AppointmentStatus.COMPLETED);
        long given = feedbackRepository.countByPatientAndDoctor(patient, doctor);
        return new int[]{(int) completed, (int) given};
    }

    @Override
    public Feedback getFeedback(Feedback fbd) {
        return feedbackRepository.findById(fbd.getFeedbackId())
                .orElseThrow(() -> new ResourceNotFoundException("Feedback", "feedbackId", fbd.getFeedbackId()));
    }

    @Override
    public List<Feedback> getAllFeedbacks(Doctor doc) {
        Doctor doctor = doctorRepository.findById(doc.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doc.getDoctorId()));
        return feedbackRepository.findByDoctor(doctor);
    }

    @Override
    public List<Feedback> getAllFeedbacks() {
        return feedbackRepository.findAll();
    }
}
