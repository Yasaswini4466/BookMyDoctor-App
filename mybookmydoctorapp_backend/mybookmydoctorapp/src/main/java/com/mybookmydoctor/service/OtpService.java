package com.mybookmydoctor.service;

import com.mybookmydoctor.entity.PasswordResetOtp;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.*;
import com.mybookmydoctor.repository.PasswordResetOtpRepository;
import com.mybookmydoctor.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int MAX_OTP_ATTEMPTS = 3;
    private static final int MAX_OTP_REQUESTS_PER_HOUR = 5;

    private final PasswordResetOtpRepository otpRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public OtpService(PasswordResetOtpRepository otpRepository,
                      UserRepository userRepository,
                      EmailService emailService,
                      PasswordEncoder passwordEncoder) {
        this.otpRepository   = otpRepository;
        this.userRepository  = userRepository;
        this.emailService    = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void sendOtp(String email) {
        // Verify user exists
        userRepository.findByUserName(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        // Rate limit: max 5 OTP requests per hour
        long recentRequests = otpRepository.countByEmailAndCreatedAtAfter(
                email, LocalDateTime.now().minusHours(1));
        if (recentRequests >= MAX_OTP_REQUESTS_PER_HOUR) {
            throw new TooManyRequestsException(
                    "Too many OTP requests. Please try again later.");
        }

        // Generate 6-digit OTP
        String otp = String.format("%06d", secureRandom.nextInt(1000000));

        // Save OTP record
        PasswordResetOtp otpEntity = new PasswordResetOtp();
        otpEntity.setEmail(email);
        otpEntity.setOtp(otp);
        otpEntity.setExpiryTime(LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES));
        otpEntity.setUsed(false);
        otpEntity.setCreatedAt(LocalDateTime.now());
        otpEntity.setAttempts(0);
        otpRepository.save(otpEntity);

        // Send email
        emailService.sendOtpEmail(email, otp);
        log.info("OTP generated and sent for email: {}", email);
    }

    @Transactional
    public void verifyOtp(String email, String otp) {
        PasswordResetOtp otpRecord = otpRepository
                .findTopByEmailAndUsedFalseOrderByCreatedAtDesc(email)
                .orElseThrow(() -> new InvalidOtpException(
                        "No OTP found for this email. Please request a new one."));

        // Check max attempts
        if (otpRecord.getAttempts() >= MAX_OTP_ATTEMPTS) {
            otpRecord.setUsed(true);
            otpRepository.save(otpRecord);
            throw new InvalidOtpException(
                    "Maximum OTP attempts exceeded. Please request a new OTP.");
        }

        // Check expiry
        if (LocalDateTime.now().isAfter(otpRecord.getExpiryTime())) {
            otpRecord.setUsed(true);
            otpRepository.save(otpRecord);
            throw new OtpExpiredException("OTP has expired. Please request a new one.");
        }

        // Check OTP match
        if (!otpRecord.getOtp().equals(otp)) {
            otpRecord.setAttempts(otpRecord.getAttempts() + 1);
            otpRepository.save(otpRecord);
            int remaining = MAX_OTP_ATTEMPTS - otpRecord.getAttempts();
            throw new InvalidOtpException(
                    "Invalid OTP. " + remaining + " attempt(s) remaining.");
        }

        // OTP is valid — mark as used
        otpRecord.setUsed(true);
        otpRepository.save(otpRecord);
        log.info("OTP verified successfully for email: {}", email);
    }

    @Transactional
    public void resetPassword(String email, String newPassword, String confirmPassword) {
        // Validate password match — skip if confirmPassword not sent
        if (confirmPassword != null && !confirmPassword.isBlank()
                && !newPassword.equals(confirmPassword)) {
            throw new PasswordMismatchException(
                    "New password and confirm password do not match.");
        }

        // Find user
        User user = userRepository.findByUserName(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        // Encode and update password
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Cleanup old OTPs for this email
        otpRepository.deleteByExpiryTimeBefore(LocalDateTime.now());

        log.info("Password reset successfully for email: {}", email);
    }
}
