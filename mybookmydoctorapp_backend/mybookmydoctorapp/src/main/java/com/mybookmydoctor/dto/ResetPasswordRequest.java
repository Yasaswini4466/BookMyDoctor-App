package com.mybookmydoctor.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class ResetPasswordRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    // accepts both "newPassword" and "password" from frontend
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_+\\-=\\[\\]{};':,.<>?/|`~]).{8,}$",
        message = "Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    )
    private String newPassword;

    private String password; // alias — frontend may send "password" instead of "newPassword"

    private String confirmPassword;

    public ResetPasswordRequest() {}

    public String getEmail()                  { return email; }
    public void setEmail(String v)            { this.email = v; }

    public String getNewPassword()            { return newPassword; }
    public void setNewPassword(String v)      { this.newPassword = v; }

    // alias setter: if frontend sends "password", store it as newPassword
    public String getPassword()               { return password; }
    public void setPassword(String v)         { this.password = v; this.newPassword = v; }

    public String getConfirmPassword()        { return confirmPassword; }
    public void setConfirmPassword(String v)  { this.confirmPassword = v; }

    // returns whichever was set
    public String resolvedNewPassword() {
        return newPassword != null ? newPassword : password;
    }
}
