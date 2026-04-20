package com.mybookmydoctor.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "password_reset_otp")
public class PasswordResetOtp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false, length = 6)
    private String otp;

    @Column(nullable = false)
    private LocalDateTime expiryTime;

    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 0")
    private boolean used = false;

    @Column(nullable = false, columnDefinition = "datetime DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false, columnDefinition = "INT DEFAULT 0")
    private int attempts = 0;

    public PasswordResetOtp() {}

    public int getId()                        { return id; }
    public void setId(int v)                  { this.id = v; }

    public String getEmail()                  { return email; }
    public void setEmail(String v)            { this.email = v; }

    public String getOtp()                    { return otp; }
    public void setOtp(String v)              { this.otp = v; }

    public LocalDateTime getExpiryTime()      { return expiryTime; }
    public void setExpiryTime(LocalDateTime v){ this.expiryTime = v; }

    public boolean isUsed()                   { return used; }
    public void setUsed(boolean v)            { this.used = v; }

    public LocalDateTime getCreatedAt()       { return createdAt; }
    public void setCreatedAt(LocalDateTime v) { this.createdAt = v; }

    public int getAttempts()                  { return attempts; }
    public void setAttempts(int v)            { this.attempts = v; }
}
