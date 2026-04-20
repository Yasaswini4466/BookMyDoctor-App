package com.mybookmydoctor.dto;

import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @NotBlank(message = "Username is required")
    private String userName;

    @NotBlank(message = "Password is required")
    private String password;

    private String captchaId;
    private String captchaInput;

    public LoginRequest() {}

    public LoginRequest(String userName, String password) {
        this.userName = userName;
        this.password = password;
    }

    public String getUserName()            { return userName; }
    public void setUserName(String v)      { this.userName = v; }

    public String getPassword()            { return password; }
    public void setPassword(String v)      { this.password = v; }

    public String getCaptchaId()           { return captchaId; }
    public void setCaptchaId(String v)     { this.captchaId = v; }

    public String getCaptchaInput()        { return captchaInput; }
    public void setCaptchaInput(String v)  { this.captchaInput = v; }
}
