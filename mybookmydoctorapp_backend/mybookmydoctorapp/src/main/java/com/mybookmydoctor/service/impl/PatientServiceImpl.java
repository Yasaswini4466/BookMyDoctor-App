package com.mybookmydoctor.service.impl;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.repository.IPatientRepository;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.service.IPatientService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class PatientServiceImpl implements IPatientService {

    private static final Logger log = LoggerFactory.getLogger(PatientServiceImpl.class);

    private final IPatientRepository patientRepository;
    private final IUserRepository    userRepository;
    private final PasswordEncoder    passwordEncoder;

    public PatientServiceImpl(IPatientRepository patientRepository,
                              IUserRepository userRepository,
                              PasswordEncoder passwordEncoder) {
        this.patientRepository = patientRepository;
        this.userRepository    = userRepository;
        this.passwordEncoder   = passwordEncoder;
    }

    @Override
    @Transactional
    public Patient addPatient(Patient bean) {
        if (userRepository.existsByUserName(bean.getEmail())) {
            throw new DuplicateResourceException("User", "userName", bean.getEmail());
        }
        User user = User.builder()
                .userName(bean.getEmail())
                .password(passwordEncoder.encode(bean.getPassword()))
                .role(User.Role.ROLE_PATIENT)
                .build();
        User savedUser = userRepository.addUser(user);
        bean.setPassword(passwordEncoder.encode(bean.getPassword()));
        bean.setUser(savedUser);
        Patient saved = patientRepository.addPatient(bean);
        log.info("Patient registered: {} (id={})", saved.getPatientName(), saved.getPatientId());
        return saved;
    }

    @Override
    @Transactional
    public Patient updatePatientDetails(Patient bean) {
        if (bean.getPassword() != null && !bean.getPassword().isBlank()) {
            bean.setPassword(passwordEncoder.encode(bean.getPassword()));
        }
        return patientRepository.updatePatientDetails(bean);
    }

    @Override
    @Transactional
    public Patient removePatientDetails(Patient bean) {
        Patient removed = patientRepository.removePatientDetails(bean);
        log.info("Patient removed: {}", removed.getPatientName());
        return removed;
    }

    @Override
    @Transactional(readOnly = true)
    public Patient getPatient(Patient bean) {
        return patientRepository.getPatient(bean);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Patient> getAllPatient() {
        return patientRepository.getAllPatient();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Patient> getPatientListByDoctor(Doctor doctor) {
        return patientRepository.getPatientListByDoctor(doctor);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Patient> getPatientListByDate(LocalDate appdate) {
        return patientRepository.getPatientListByDate(appdate);
    }
}
