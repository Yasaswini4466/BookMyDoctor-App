package com.mybookmydoctor.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VerifyOtpRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "OTP is required")
    @Size(min = 6, max = 6, message = "OTP must be 6 digits")
    private String otp;

    public VerifyOtpRequest() {}

    public String getEmail()        { return email; }
    public void setEmail(String v)  { this.email = v; }

    public String getOtp()          { return otp; }
    public void setOtp(String v)    { this.otp = v; }
}
