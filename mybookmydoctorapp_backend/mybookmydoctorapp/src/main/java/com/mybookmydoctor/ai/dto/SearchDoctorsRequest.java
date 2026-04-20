package com.mybookmydoctor.ai.dto;

/** Body for POST /api/ai/actions/search-doctors. */
public class SearchDoctorsRequest {

    private String specialty;
    private String location;
    private String doctorName;

    public SearchDoctorsRequest() {}

    public String getSpecialty()            { return specialty; }
    public void setSpecialty(String v)      { this.specialty = v; }

    public String getLocation()             { return location; }
    public void setLocation(String v)       { this.location = v; }

    public String getDoctorName()           { return doctorName; }
    public void setDoctorName(String v)     { this.doctorName = v; }
}
