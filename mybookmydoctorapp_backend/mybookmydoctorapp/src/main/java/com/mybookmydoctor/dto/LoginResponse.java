package com.mybookmydoctor.dto;

public class LoginResponse {

    private String token;
    private String tokenType;
    private String userName;
    private String role;
    private int    userId;
    private int    profileId;

    public LoginResponse() {}

    public LoginResponse(String token, String tokenType, String userName, String role, int userId, int profileId) {
        this.token     = token;
        this.tokenType = tokenType;
        this.userName  = userName;
        this.role      = role;
        this.userId    = userId;
        this.profileId = profileId;
    }

    public String getToken()           { return token; }
    public void setToken(String v)     { this.token = v; }

    public String getTokenType()       { return tokenType; }
    public void setTokenType(String v) { this.tokenType = v; }

    public String getUserName()        { return userName; }
    public void setUserName(String v)  { this.userName = v; }

    public String getRole()            { return role; }
    public void setRole(String v)      { this.role = v; }

    public int getUserId()             { return userId; }
    public void setUserId(int v)       { this.userId = v; }

    public int getProfileId()          { return profileId; }
    public void setProfileId(int v)    { this.profileId = v; }

    public static LoginResponse of(String token, String userName, String role, int userId, int profileId) {
        return builder()
                .token(token)
                .tokenType("Bearer")
                .userName(userName)
                .role(role)
                .userId(userId)
                .profileId(profileId)
                .build();
    }

    /* ── Builder ── */
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String token;
        private String tokenType;
        private String userName;
        private String role;
        private int    userId;
        private int    profileId;

        public Builder token(String v)     { this.token     = v; return this; }
        public Builder tokenType(String v) { this.tokenType = v; return this; }
        public Builder userName(String v)  { this.userName  = v; return this; }
        public Builder role(String v)      { this.role      = v; return this; }
        public Builder userId(int v)       { this.userId    = v; return this; }
        public Builder profileId(int v)    { this.profileId = v; return this; }

        public LoginResponse build() {
            LoginResponse r = new LoginResponse();
            r.setToken(token);
            r.setTokenType(tokenType);
            r.setUserName(userName);
            r.setRole(role);
            r.setUserId(userId);
            r.setProfileId(profileId);
            return r;
        }
    }
}
