package com.mybookmydoctor.service.impl;

import com.mybookmydoctor.dto.LoginRequest;
import com.mybookmydoctor.dto.LoginResponse;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.InvalidCredentialsException;
import com.mybookmydoctor.repository.AdminRepository;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.repository.PatientRepository;
import com.mybookmydoctor.security.JwtUtil;
import com.mybookmydoctor.service.IUserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserServiceImpl implements IUserService {

    private static final Logger log = LoggerFactory.getLogger(UserServiceImpl.class);

    private final IUserRepository       userRepository;
    private final PatientRepository     patientRepository;
    private final DoctorRepository      doctorRepository;
    private final AdminRepository       adminRepository;
    private final PasswordEncoder       passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil               jwtUtil;

    public UserServiceImpl(IUserRepository userRepository,
                           PatientRepository patientRepository,
                           DoctorRepository doctorRepository,
                           AdminRepository adminRepository,
                           PasswordEncoder passwordEncoder,
                           @Lazy AuthenticationManager authenticationManager,
                           JwtUtil jwtUtil) {
        this.userRepository        = userRepository;
        this.patientRepository     = patientRepository;
        this.doctorRepository      = doctorRepository;
        this.adminRepository       = adminRepository;
        this.passwordEncoder       = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil               = jwtUtil;
    }

    @Override
    public LoginResponse login(LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUserName(), loginRequest.getPassword()));
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String token = jwtUtil.generateToken(userDetails);

            User lookup = new User();
            lookup.setUserName(loginRequest.getUserName());
            User user = userRepository.validateUser(lookup);

            int profileId = resolveProfileId(user);

            log.info("User logged in: {}", loginRequest.getUserName());
            return LoginResponse.of(token, user.getUserName(), user.getRole().name(),
                    user.getUserId(), profileId);

        } catch (BadCredentialsException e) {
            throw new InvalidCredentialsException("Invalid username or password.");
        }
    }

    private int resolveProfileId(User user) {
        String email = user.getUserName();
        switch (user.getRole()) {
            case ROLE_PATIENT:
                return patientRepository.findByEmail(email)
                        .map(p -> p.getPatientId()).orElse(0);
            case ROLE_DOCTOR:
                return doctorRepository.findByEmail(email)
                        .map(d -> d.getDoctorId()).orElse(0);
            case ROLE_ADMIN:
                return adminRepository.findByEmail(email)
                        .map(a -> a.getAdminId()).orElse(0);
            default:
                return 0;
        }
    }

    @Override
    public User validateUser(LoginRequest loginRequest) {
        User lookup = new User();
        lookup.setUserName(loginRequest.getUserName());
        User user = userRepository.validateUser(lookup);
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid credentials.");
        }
        return user;
    }

    @Override
    @Transactional
    public User addUser(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.addUser(user);
    }

    @Override
    @Transactional
    public User removeUser(User user) {
        User removed = userRepository.removeUser(user);
        log.info("Removed user: {}", removed.getUserName());
        return removed;
    }

    @Override
    @Transactional
    public User updateUser(User user) {
        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        return userRepository.updateUser(user);
    }
}
