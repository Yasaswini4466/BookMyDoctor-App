package com.mybookmydoctor.service.impl;

import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.IDoctorRepository;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.service.IDoctorService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DoctorServiceImpl implements IDoctorService {

    private static final Logger log = LoggerFactory.getLogger(DoctorServiceImpl.class);

    private final IDoctorRepository doctorRepository;
    private final DoctorRepository  doctorJpaRepository;
    private final IUserRepository   userRepository;
    private final PasswordEncoder   passwordEncoder;

    public DoctorServiceImpl(IDoctorRepository doctorRepository,
                             DoctorRepository doctorJpaRepository,
                             IUserRepository userRepository,
                             PasswordEncoder passwordEncoder) {
        this.doctorRepository    = doctorRepository;
        this.doctorJpaRepository = doctorJpaRepository;
        this.userRepository      = userRepository;
        this.passwordEncoder     = passwordEncoder;
    }

    @Override
    @Transactional
    public Doctor addDoctor(Doctor bean) {
        if (userRepository.existsByUserName(bean.getEmail())) {
            throw new DuplicateResourceException("User", "userName", bean.getEmail());
        }
        User user = User.builder()
                .userName(bean.getEmail())
                .password(passwordEncoder.encode(bean.getPassword()))
                .role(User.Role.ROLE_DOCTOR)
                .build();
        User savedUser = userRepository.addUser(user);
        bean.setPassword(passwordEncoder.encode(bean.getPassword()));
        bean.setUser(savedUser);
        Doctor saved = doctorRepository.addDoctor(bean);
        log.info("Doctor added: {} | Speciality: {}", saved.getDoctorName(), saved.getSpeciality());
        return saved;
    }

    @Override
    @Transactional
    public Doctor updateDoctorProfile(Doctor bean) {
        if (bean.getPassword() != null && !bean.getPassword().isBlank()) {
            bean.setPassword(passwordEncoder.encode(bean.getPassword()));
        }
        return doctorRepository.updateDoctorProfile(bean);
    }

    @Override
    @Transactional
    public AvailabilityDates addAvailability(AvailabilityDates bean) {
        AvailabilityDates saved = doctorRepository.addAvailability(bean);
        log.info("Availability added for doctor from {} to {}",
                saved.getFromDate(), saved.getEndDate());
        return saved;
    }

    @Override
    @Transactional
    public AvailabilityDates updateAvailability(AvailabilityDates bean) {
        return doctorRepository.updateAvailability(bean);
    }

    @Override
    @Transactional(readOnly = true)
    public Doctor getDoctor(Doctor doc) {
        return doctorRepository.getDoctor(doc);
    }

    @Override
    @Transactional
    public Doctor removeDoctor(Doctor doc) {
        Doctor removed = doctorRepository.removeDoctor(doc);
        log.info("Doctor removed: {}", removed.getDoctorName());
        return removed;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Doctor> getDoctorList() {
        return doctorRepository.getDoctorList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Doctor> getDoctorList(String speciality) {
        return doctorRepository.getDoctorList(speciality);
    }

    @Override
    @Transactional
    public void deleteAvailability(int availabilityId, int doctorId) {
        doctorRepository.deleteAvailability(availabilityId, doctorId);
        log.info("Availability id={} deleted for doctor id={}", availabilityId, doctorId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AvailabilityDates> getAvailabilityByDoctorId(int doctorId) {
        return doctorRepository.getAvailabilityByDoctorId(doctorId);
    }

    @Override
    @Transactional(readOnly = true)
    public Doctor getDoctorByEmail(String email) {
        return doctorJpaRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "email", email));
    }
}
