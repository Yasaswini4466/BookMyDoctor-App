package com.mybookmydoctor.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.util.Objects;

@Entity
@Table(name = "admins")
public class Admin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int adminId;

    @NotBlank(message = "Admin name is required")
    @Column(nullable = false)
    private String adminName;

    @NotBlank(message = "Contact number is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Contact number must be exactly 10 digits")
    @Column(nullable = false, unique = true)
    private String contactNumber;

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

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", referencedColumnName = "userId")
    private User user;

    public Admin() {}

    public Admin(int adminId, String adminName, String contactNumber,
                 String email, String password, User user) {
        this.adminId       = adminId;
        this.adminName     = adminName;
        this.contactNumber = contactNumber;
        this.email         = email;
        this.password      = password;
        this.user          = user;
    }

    public int getAdminId()                    { return adminId; }
    public void setAdminId(int v)              { this.adminId = v; }

    public String getAdminName()               { return adminName; }
    public void setAdminName(String v)         { this.adminName = v; }

    public String getContactNumber()           { return contactNumber; }
    public void setContactNumber(String v)     { this.contactNumber = v; }

    public String getEmail()                   { return email; }
    public void setEmail(String v)             { this.email = v; }

    public String getPassword()                { return password; }
    public void setPassword(String v)          { this.password = v; }

    public User getUser()                      { return user; }
    public void setUser(User v)                { this.user = v; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Admin)) return false;
        Admin a = (Admin) o;
        return adminId == a.adminId && Objects.equals(email, a.email);
    }

    @Override
    public int hashCode() { return Objects.hash(adminId, email); }

    @Override
    public String toString() {
        return "Admin{adminId=" + adminId + ", adminName='" + adminName
                + "', email='" + email + "'}";
    }

    /* ── Builder ── */
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private int    adminId;
        private String adminName;
        private String contactNumber;
        private String email;
        private String password;
        private User   user;

        public Builder adminId(int v)            { this.adminId       = v; return this; }
        public Builder adminName(String v)       { this.adminName     = v; return this; }
        public Builder contactNumber(String v)   { this.contactNumber = v; return this; }
        public Builder email(String v)           { this.email         = v; return this; }
        public Builder password(String v)        { this.password      = v; return this; }
        public Builder user(User v)              { this.user          = v; return this; }

        public Admin build() {
            Admin a = new Admin();
            a.setAdminId(adminId);
            a.setAdminName(adminName);
            a.setContactNumber(contactNumber);
            a.setEmail(email);
            a.setPassword(password);
            a.setUser(user);
            return a;
        }
    }
}
