package com.mybookmydoctor.dto;

import jakarta.validation.constraints.*;

public class DoctorRegisterRequest {

    @NotBlank(message = "Doctor name is required")
    private String doctorName;

    @NotBlank(message = "Speciality is required")
    private String speciality;

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "Hospital name is required")
    private String hospitalName;

    @NotBlank(message = "Mobile number is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Mobile number must be exactly 10 digits")
    private String mobileNo;

    @Email(message = "Invalid email address")
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_+\\-=\\[\\]{};':,.<>?/|`~]).{8,}$",
        message = "Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    )
    private String password;

    @DecimalMin(value = "0.0", inclusive = false, message = "Charge per visit must be positive")
    private double chargedPerVisit;

    public DoctorRegisterRequest() {}

    public String getDoctorName()               { return doctorName; }
    public void setDoctorName(String v)         { this.doctorName = v; }

    public String getSpeciality()               { return speciality; }
    public void setSpeciality(String v)         { this.speciality = v; }

    public String getLocation()                 { return location; }
    public void setLocation(String v)           { this.location = v; }

    public String getHospitalName()             { return hospitalName; }
    public void setHospitalName(String v)       { this.hospitalName = v; }

    public String getMobileNo()                 { return mobileNo; }
    public void setMobileNo(String v)           { this.mobileNo = v; }

    public String getEmail()                    { return email; }
    public void setEmail(String v)              { this.email = v; }

    public String getPassword()                 { return password; }
    public void setPassword(String v)           { this.password = v; }

    public double getChargedPerVisit()          { return chargedPerVisit; }
    public void setChargedPerVisit(double v)    { this.chargedPerVisit = v; }
}
