package com.mybookmydoctor.repository.impl;

import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.AvailabilityDatesRepository;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.IDoctorRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class DoctorDaoImpl implements IDoctorRepository {

    private final DoctorRepository doctorRepository;
    private final AvailabilityDatesRepository availabilityRepository;

    public DoctorDaoImpl(DoctorRepository doctorRepository,
                                AvailabilityDatesRepository availabilityRepository) {
        this.doctorRepository = doctorRepository;
        this.availabilityRepository = availabilityRepository;
    }

    @Override
    public Doctor addDoctor(Doctor bean) {
        if (doctorRepository.existsByEmail(bean.getEmail())) {
            throw new DuplicateResourceException("Doctor", "email", bean.getEmail());
        }
        if (doctorRepository.existsByMobileNo(bean.getMobileNo())) {
            throw new DuplicateResourceException("Doctor", "mobileNo", bean.getMobileNo());
        }
        return doctorRepository.save(bean);
    }

    @Override
    public Doctor updateDoctorProfile(Doctor bean) {
        Doctor existing = doctorRepository.findById(bean.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", bean.getDoctorId()));
        existing.setDoctorName(bean.getDoctorName());
        existing.setSpeciality(bean.getSpeciality());
        existing.setLocation(bean.getLocation());
        existing.setHospitalName(bean.getHospitalName());
        existing.setMobileNo(bean.getMobileNo());
        existing.setChargedPerVisit(bean.getChargedPerVisit());
        if (bean.getPassword() != null && !bean.getPassword().isBlank()) {
            existing.setPassword(bean.getPassword());
        }
        return doctorRepository.save(existing);
    }

    @Override
    public AvailabilityDates addAvailability(AvailabilityDates bean) {
        Doctor doctor = doctorRepository.findById(bean.getDoctor().getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", bean.getDoctor().getDoctorId()));
        if (bean.getFromDate().isAfter(bean.getEndDate())) {
            throw new IllegalArgumentException("From date cannot be after end date.");
        }
        bean.setDoctor(doctor);
        return availabilityRepository.save(bean);
    }

    @Override
    public AvailabilityDates updateAvailability(AvailabilityDates bean) {
        AvailabilityDates existing = availabilityRepository.findById(bean.getAvailabilityId())
                .orElseThrow(() -> new ResourceNotFoundException("AvailabilityDates", "id", bean.getAvailabilityId()));
        if (bean.getFromDate().isAfter(bean.getEndDate())) {
            throw new IllegalArgumentException("From date cannot be after end date.");
        }
        existing.setFromDate(bean.getFromDate());
        existing.setEndDate(bean.getEndDate());
        existing.setShiftType(bean.getShiftType());
        existing.setStartTime(bean.getStartTime());
        existing.setEndTime(bean.getEndTime());
        return availabilityRepository.save(existing);
    }

    @Override
    public void deleteAvailability(int availabilityId, int doctorId) {
        AvailabilityDates existing = availabilityRepository.findById(availabilityId)
                .orElseThrow(() -> new ResourceNotFoundException("AvailabilityDates", "id", availabilityId));
        if (existing.getDoctor().getDoctorId() != doctorId) {
            throw new IllegalArgumentException("This availability does not belong to the specified doctor.");
        }
        availabilityRepository.delete(existing);
    }

    @Override
    public List<AvailabilityDates> getAvailabilityByDoctorId(int doctorId) {
        doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doctorId));
        return availabilityRepository.findByDoctorDoctorIdOrderByFromDateAsc(doctorId);
    }

    @Override
    public Doctor getDoctor(Doctor doc) {
        return doctorRepository.findById(doc.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doc.getDoctorId()));
    }

    @Override
    public Doctor removeDoctor(Doctor doc) {
        Doctor existing = doctorRepository.findById(doc.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doc.getDoctorId()));
        doctorRepository.delete(existing);
        return existing;
    }

    @Override
    public List<Doctor> getDoctorList() {
        return doctorRepository.findAll();
    }

    @Override
    public List<Doctor> getDoctorList(String speciality) {
        return doctorRepository.findBySpecialityIgnoreCase(speciality);
    }
}
