package com.mybookmydoctor.repository.impl;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.IPatientRepository;
import com.mybookmydoctor.repository.PatientRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public class PatientDaoImpl implements IPatientRepository {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public PatientDaoImpl(PatientRepository patientRepository,
                                 DoctorRepository doctorRepository) {
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    @Override
    public Patient addPatient(Patient bean) {
        if (patientRepository.existsByEmail(bean.getEmail())) {
            throw new DuplicateResourceException("Patient", "email", bean.getEmail());
        }
        if (patientRepository.existsByMobileNo(bean.getMobileNo())) {
            throw new DuplicateResourceException("Patient", "mobileNo", bean.getMobileNo());
        }
        return patientRepository.save(bean);
    }

    @Override
    public Patient updatePatientDetails(Patient bean) {
        Patient existing = patientRepository.findById(bean.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", bean.getPatientId()));
        existing.setPatientName(bean.getPatientName());
        existing.setMobileNo(bean.getMobileNo());
        existing.setBloodGroup(bean.getBloodGroup());
        existing.setGender(bean.getGender());
        existing.setAge(bean.getAge());
        existing.setAddress(bean.getAddress());
        if (bean.getPassword() != null && !bean.getPassword().isBlank()) {
            existing.setPassword(bean.getPassword());
        }
        return patientRepository.save(existing);
    }

    @Override
    public Patient removePatientDetails(Patient bean) {
        Patient existing = patientRepository.findById(bean.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", bean.getPatientId()));
        patientRepository.delete(existing);
        return existing;
    }

    @Override
    public Patient getPatient(Patient bean) {
        return patientRepository.findById(bean.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", bean.getPatientId()));
    }

    @Override
    public List<Patient> getAllPatient() {
        return patientRepository.findAll();
    }

    @Override
    public List<Patient> getPatientListByDoctor(Doctor doctor) {
        Doctor existing = doctorRepository.findById(doctor.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doctor.getDoctorId()));
        return patientRepository.findPatientsByDoctor(existing);
    }

    @Override
    public List<Patient> getPatientListByDate(LocalDate appdate) {
        return patientRepository.findPatientsByAppointmentDate(appdate);
    }
}
