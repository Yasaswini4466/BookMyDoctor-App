package com.mybookmydoctor.dto;

public class AdminInsightsDto {

    private String topDoctorName;
    private String topDoctorSpeciality;
    private long   topDoctorAppointments;

    private String popularSpecialty;
    private long   popularSpecialtyCount;

    public AdminInsightsDto() {}

    public String getTopDoctorName()                   { return topDoctorName; }
    public void setTopDoctorName(String v)             { this.topDoctorName = v; }

    public String getTopDoctorSpeciality()              { return topDoctorSpeciality; }
    public void setTopDoctorSpeciality(String v)        { this.topDoctorSpeciality = v; }

    public long getTopDoctorAppointments()             { return topDoctorAppointments; }
    public void setTopDoctorAppointments(long v)       { this.topDoctorAppointments = v; }

    public String getPopularSpecialty()                { return popularSpecialty; }
    public void setPopularSpecialty(String v)          { this.popularSpecialty = v; }

    public long getPopularSpecialtyCount()             { return popularSpecialtyCount; }
    public void setPopularSpecialtyCount(long v)       { this.popularSpecialtyCount = v; }
}
