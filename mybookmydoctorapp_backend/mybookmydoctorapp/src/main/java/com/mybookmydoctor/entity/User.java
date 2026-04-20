package com.mybookmydoctor.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.util.Objects;

@Entity
@Table(name = "users", uniqueConstraints = @UniqueConstraint(columnNames = "userName"))
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int userId;

    @NotBlank(message = "Username is required")
    @Column(nullable = false, unique = true)
    private String userName;

    @NotBlank(message = "Password is required")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_+\\-=\\[\\]{};':,.<>?/|`~]).{8,}$",
        message = "Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    )
    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    public enum Role {
        ROLE_PATIENT, ROLE_DOCTOR, ROLE_ADMIN
    }

    public User() {}

    public User(int userId, String userName, String password, Role role) {
        this.userId   = userId;
        this.userName = userName;
        this.password = password;
        this.role     = role;
    }

    public int getUserId()           { return userId; }
    public void setUserId(int v)     { this.userId = v; }

    public String getUserName()          { return userName; }
    public void setUserName(String v)    { this.userName = v; }

    public String getPassword()          { return password; }
    public void setPassword(String v)    { this.password = v; }

    public Role getRole()            { return role; }
    public void setRole(Role v)      { this.role = v; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof User)) return false;
        User u = (User) o;
        return userId == u.userId && Objects.equals(userName, u.userName);
    }

    @Override
    public int hashCode() { return Objects.hash(userId, userName); }

    @Override
    public String toString() {
        return "User{userId=" + userId + ", userName='" + userName + "', role=" + role + "}";
    }

    /* ── Builder ── */
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private int    userId;
        private String userName;
        private String password;
        private Role   role;

        public Builder userId(int v)       { this.userId   = v; return this; }
        public Builder userName(String v)  { this.userName = v; return this; }
        public Builder password(String v)  { this.password = v; return this; }
        public Builder role(Role v)        { this.role     = v; return this; }

        public User build() {
            User u = new User();
            u.setUserId(userId);
            u.setUserName(userName);
            u.setPassword(password);
            u.setRole(role);
            return u;
        }
    }
}
