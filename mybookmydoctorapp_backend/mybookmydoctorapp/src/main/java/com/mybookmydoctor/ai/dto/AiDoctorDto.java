package com.mybookmydoctor.ai.dto;

/** Doctor card shown in AI results (no sensitive fields like password). */
public class AiDoctorDto {

    private int    doctorId;
    private String doctorName;
    private String speciality;
    private String location;
    private String hospitalName;
    private double chargedPerVisit;
    private boolean available;  // true when availability records exist

    public AiDoctorDto() {}

    public AiDoctorDto(int doctorId, String doctorName, String speciality,
                       String location, String hospitalName,
                       double chargedPerVisit, boolean available) {
        this.doctorId        = doctorId;
        this.doctorName      = doctorName;
        this.speciality      = speciality;
        this.location        = location;
        this.hospitalName    = hospitalName;
        this.chargedPerVisit = chargedPerVisit;
        this.available       = available;
    }

    public int getDoctorId()                { return doctorId; }
    public void setDoctorId(int v)          { this.doctorId = v; }

    public String getDoctorName()           { return doctorName; }
    public void setDoctorName(String v)     { this.doctorName = v; }

    public String getSpeciality()           { return speciality; }
    public void setSpeciality(String v)     { this.speciality = v; }

    public String getLocation()             { return location; }
    public void setLocation(String v)       { this.location = v; }

    public String getHospitalName()         { return hospitalName; }
    public void setHospitalName(String v)   { this.hospitalName = v; }

    public double getChargedPerVisit()      { return chargedPerVisit; }
    public void setChargedPerVisit(double v){ this.chargedPerVisit = v; }

    public boolean isAvailable()            { return available; }
    public void setAvailable(boolean v)     { this.available = v; }
}
