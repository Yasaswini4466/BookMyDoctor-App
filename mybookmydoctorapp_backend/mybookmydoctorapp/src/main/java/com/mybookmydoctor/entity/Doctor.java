package com.mybookmydoctor.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Entity
@Table(name = "doctors")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int doctorId;

    @NotBlank(message = "Doctor name is required")
    @Column(nullable = false)
    private String doctorName;

    @NotBlank(message = "Speciality is required")
    @Column(nullable = false)
    private String speciality;

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "Hospital name is required")
    private String hospitalName;

    @NotBlank(message = "Mobile number is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Mobile number must be exactly 10 digits")
    @Column(nullable = false, unique = true)
    private String mobileNo;

    @Email(message = "Invalid email address")
    @NotBlank(message = "Email is required")
    @Column(nullable = false, unique = true)
    private String email;

    @NotBlank(message = "Password is required")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_+\\-=\\[\\]{};':,.<>?/|`~]).{8,}$",
        message = "Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    )
    @Column(nullable = false)
    private String password;

    @DecimalMin(value = "0.0", inclusive = false, message = "Charge per visit must be positive")
    private double chargedPerVisit;

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", referencedColumnName = "userId")
    private User user;

    @JsonIgnore
    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Appointment> appointments = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Feedback> feedbacks = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<AvailabilityDates> availabilityDates = new ArrayList<>();

    public Doctor() {}

    public int getDoctorId()                           { return doctorId; }
    public void setDoctorId(int v)                     { this.doctorId = v; }

    public String getDoctorName()                      { return doctorName; }
    public void setDoctorName(String v)                { this.doctorName = v; }

    public String getSpeciality()                      { return speciality; }
    public void setSpeciality(String v)                { this.speciality = v; }

    public String getLocation()                        { return location; }
    public void setLocation(String v)                  { this.location = v; }

    public String getHospitalName()                    { return hospitalName; }
    public void setHospitalName(String v)              { this.hospitalName = v; }

    public String getMobileNo()                        { return mobileNo; }
    public void setMobileNo(String v)                  { this.mobileNo = v; }

    public String getEmail()                           { return email; }
    public void setEmail(String v)                     { this.email = v; }

    public String getPassword()                        { return password; }
    public void setPassword(String v)                  { this.password = v; }

    public double getChargedPerVisit()                 { return chargedPerVisit; }
    public void setChargedPerVisit(double v)           { this.chargedPerVisit = v; }

    public User getUser()                              { return user; }
    public void setUser(User v)                        { this.user = v; }

    public List<Appointment> getAppointments()         { return appointments; }
    public void setAppointments(List<Appointment> v)   { this.appointments = v; }

    public List<Feedback> getFeedbacks()               { return feedbacks; }
    public void setFeedbacks(List<Feedback> v)         { this.feedbacks = v; }

    public List<AvailabilityDates> getAvailabilityDates()          { return availabilityDates; }
    public void setAvailabilityDates(List<AvailabilityDates> v)    { this.availabilityDates = v; }

    /* equals/hashCode exclude collection fields */
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Doctor)) return false;
        Doctor d = (Doctor) o;
        return doctorId == d.doctorId && Objects.equals(email, d.email);
    }

    @Override
    public int hashCode() { return Objects.hash(doctorId, email); }

    @Override
    public String toString() {
        return "Doctor{doctorId=" + doctorId + ", doctorName='" + doctorName
                + "', speciality='" + speciality + "', email='" + email + "'}";
    }

    /* ── Builder ── */
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private int    doctorId;
        private String doctorName;
        private String speciality;
        private String location;
        private String hospitalName;
        private String mobileNo;
        private String email;
        private String password;
        private double chargedPerVisit;
        private User   user;
        private List<Appointment>      appointments      = new ArrayList<>();
        private List<Feedback>         feedbacks         = new ArrayList<>();
        private List<AvailabilityDates> availabilityDates = new ArrayList<>();

        public Builder doctorId(int v)                 { this.doctorId        = v; return this; }
        public Builder doctorName(String v)            { this.doctorName      = v; return this; }
        public Builder speciality(String v)            { this.speciality      = v; return this; }
        public Builder location(String v)              { this.location        = v; return this; }
        public Builder hospitalName(String v)          { this.hospitalName    = v; return this; }
        public Builder mobileNo(String v)              { this.mobileNo        = v; return this; }
        public Builder email(String v)                 { this.email           = v; return this; }
        public Builder password(String v)              { this.password        = v; return this; }
        public Builder chargedPerVisit(double v)       { this.chargedPerVisit = v; return this; }
        public Builder user(User v)                    { this.user            = v; return this; }
        public Builder appointments(List<Appointment> v)         { this.appointments      = v; return this; }
        public Builder feedbacks(List<Feedback> v)               { this.feedbacks         = v; return this; }
        public Builder availabilityDates(List<AvailabilityDates> v) { this.availabilityDates = v; return this; }

        public Doctor build() {
            Doctor d = new Doctor();
            d.setDoctorId(doctorId);
            d.setDoctorName(doctorName);
            d.setSpeciality(speciality);
            d.setLocation(location);
            d.setHospitalName(hospitalName);
            d.setMobileNo(mobileNo);
            d.setEmail(email);
            d.setPassword(password);
            d.setChargedPerVisit(chargedPerVisit);
            d.setUser(user);
            d.setAppointments(appointments);
            d.setFeedbacks(feedbacks);
            d.setAvailabilityDates(availabilityDates);
            return d;
        }
    }
}
