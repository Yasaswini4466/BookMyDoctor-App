package com.mybookmydoctor.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Entity
@Table(name = "patients")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int patientId;

    @NotBlank(message = "Patient name is required")
    @Column(nullable = false)
    private String patientName;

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

    private String bloodGroup;

    @NotBlank(message = "Gender is required")
    private String gender;

    @Min(value = 1, message = "Age must be a positive number")
    @Max(value = 120, message = "Age must be a realistic value")
    private int age;

    private String address;

    @CreationTimestamp
    @Column(nullable = false, updatable = false, columnDefinition = "datetime(6) DEFAULT CURRENT_TIMESTAMP(6)")
    private LocalDateTime createdAt;

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", referencedColumnName = "userId")
    private User user;

    @JsonIgnore
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Appointment> appointments = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Feedback> feedbacks = new ArrayList<>();

    public Patient() {}

    public int getPatientId()                      { return patientId; }
    public void setPatientId(int v)                { this.patientId = v; }

    public String getPatientName()                 { return patientName; }
    public void setPatientName(String v)           { this.patientName = v; }

    public String getMobileNo()                    { return mobileNo; }
    public void setMobileNo(String v)              { this.mobileNo = v; }

    public String getEmail()                       { return email; }
    public void setEmail(String v)                 { this.email = v; }

    public String getPassword()                    { return password; }
    public void setPassword(String v)              { this.password = v; }

    public String getBloodGroup()                  { return bloodGroup; }
    public void setBloodGroup(String v)            { this.bloodGroup = v; }

    public String getGender()                      { return gender; }
    public void setGender(String v)                { this.gender = v; }

    public int getAge()                            { return age; }
    public void setAge(int v)                      { this.age = v; }

    public String getAddress()                     { return address; }
    public void setAddress(String v)               { this.address = v; }

    public LocalDateTime getCreatedAt()            { return createdAt; }
    public void setCreatedAt(LocalDateTime v)      { this.createdAt = v; }

    public User getUser()                          { return user; }
    public void setUser(User v)                    { this.user = v; }

    public List<Appointment> getAppointments()     { return appointments; }
    public void setAppointments(List<Appointment> v) { this.appointments = v; }

    public List<Feedback> getFeedbacks()           { return feedbacks; }
    public void setFeedbacks(List<Feedback> v)     { this.feedbacks = v; }

    /* equals/hashCode exclude collection fields to avoid lazy-load issues */
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Patient)) return false;
        Patient p = (Patient) o;
        return patientId == p.patientId && Objects.equals(email, p.email);
    }

    @Override
    public int hashCode() { return Objects.hash(patientId, email); }

    @Override
    public String toString() {
        return "Patient{patientId=" + patientId + ", patientName='" + patientName
                + "', email='" + email + "'}";
    }

    /* ── Builder ── */
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private int    patientId;
        private String patientName;
        private String mobileNo;
        private String email;
        private String password;
        private String bloodGroup;
        private String gender;
        private int    age;
        private String address;
        private User   user;
        private List<Appointment> appointments = new ArrayList<>();
        private List<Feedback>    feedbacks    = new ArrayList<>();

        public Builder patientId(int v)               { this.patientId   = v; return this; }
        public Builder patientName(String v)          { this.patientName = v; return this; }
        public Builder mobileNo(String v)             { this.mobileNo    = v; return this; }
        public Builder email(String v)                { this.email       = v; return this; }
        public Builder password(String v)             { this.password    = v; return this; }
        public Builder bloodGroup(String v)           { this.bloodGroup  = v; return this; }
        public Builder gender(String v)               { this.gender      = v; return this; }
        public Builder age(int v)                     { this.age         = v; return this; }
        public Builder address(String v)              { this.address     = v; return this; }
        public Builder user(User v)                   { this.user        = v; return this; }
        public Builder appointments(List<Appointment> v) { this.appointments = v; return this; }
        public Builder feedbacks(List<Feedback> v)    { this.feedbacks   = v; return this; }

        public Patient build() {
            Patient p = new Patient();
            p.setPatientId(patientId);
            p.setPatientName(patientName);
            p.setMobileNo(mobileNo);
            p.setEmail(email);
            p.setPassword(password);
            p.setBloodGroup(bloodGroup);
            p.setGender(gender);
            p.setAge(age);
            p.setAddress(address);
            p.setUser(user);
            p.setAppointments(appointments);
            p.setFeedbacks(feedbacks);
            return p;
        }
    }
}
