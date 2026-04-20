package com.mybookmydoctor.controller;

import com.mybookmydoctor.dto.*;
import com.mybookmydoctor.entity.Admin;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final IUserService   userService;
    private final IDoctorService doctorService;
    private final IAdminService  adminService;
    private final OtpService     otpService;
    private final CaptchaService captchaService;

    public AuthController(IUserService userService, IDoctorService doctorService,
                          IAdminService adminService, OtpService otpService,
                          CaptchaService captchaService) {
        this.userService    = userService;
        this.doctorService  = doctorService;
        this.adminService   = adminService;
        this.otpService     = otpService;
        this.captchaService = captchaService;
    }

    /**
     * TEMPORARY bootstrap endpoint — creates the first admin.
     * DELETE THIS after seeding.
     */
    @PostMapping("/bootstrap-admin")
    public ResponseEntity<ApiResponse<Admin>> bootstrapAdmin(
            @Valid @RequestBody Admin admin) {
        Admin saved = adminService.addAdmin(admin);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Admin bootstrapped successfully", saved));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest loginRequest) {
        // Validate CAPTCHA if provided
        if (loginRequest.getCaptchaId() != null && loginRequest.getCaptchaInput() != null) {
            boolean valid = captchaService.validateCaptcha(
                    loginRequest.getCaptchaId(), loginRequest.getCaptchaInput());
            if (!valid) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Invalid CAPTCHA. Please try again."));
            }
        }
        LoginResponse response = userService.login(loginRequest);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/doctor/register")
    public ResponseEntity<ApiResponse<Doctor>> registerDoctor(
            @Valid @RequestBody DoctorRegisterRequest request) {
        Doctor doctor = Doctor.builder()
                .doctorName(request.getDoctorName())
                .speciality(request.getSpeciality())
                .location(request.getLocation())
                .hospitalName(request.getHospitalName())
                .mobileNo(request.getMobileNo())
                .email(request.getEmail())
                .password(request.getPassword())
                .chargedPerVisit(request.getChargedPerVisit())
                .build();
        Doctor saved = doctorService.addDoctor(doctor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Doctor registered successfully. You can now login with your email.", saved));
    }

    // ── Forgot Password ──

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        otpService.sendOtp(request.getEmail());
        return ResponseEntity.ok(ApiResponse.success("OTP sent to email"));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<Void>> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request) {
        otpService.verifyOtp(request.getEmail(), request.getOtp());
        return ResponseEntity.ok(ApiResponse.success("OTP verified successfully"));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @RequestBody ResetPasswordRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email is required"));
        }
        String newPwd = request.resolvedNewPassword();
        if (newPwd == null || newPwd.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Password is required"));
        }
        if (newPwd.length() < 8 || !newPwd.matches(
                "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_+\\-=\\[\\]{};':,.<>?/|`~]).{8,}$")) {
            return ResponseEntity.badRequest().body(ApiResponse.error(
                    "Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character"));
        }
        otpService.resetPassword(request.getEmail(), newPwd, request.getConfirmPassword());
        return ResponseEntity.ok(ApiResponse.success(
                "Password reset successfully. You can now login with your new password."));
    }

    // ── CAPTCHA ──

    @GetMapping("/captcha")
    public ResponseEntity<ApiResponse<CaptchaService.CaptchaResponse>> getCaptcha() {
        CaptchaService.CaptchaResponse captcha = captchaService.generateCaptcha();
        return ResponseEntity.ok(ApiResponse.success("CAPTCHA generated", captcha));
    }
}
