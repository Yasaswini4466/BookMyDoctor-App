package com.mybookmydoctor.dto;

import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;

import java.util.List;

public class DoctorDetailDto {

    private int    doctorId;
    private String doctorName;
    private String speciality;
    private String location;
    private String hospitalName;
    private String mobileNo;
    private String email;
    private double chargedPerVisit;
    private List<AvailabilityDates> availabilityDates;
    private double averageRating;
    private long   totalFeedbacks;
    private long   totalAppointments;

    public DoctorDetailDto() {}

    public int getDoctorId()                     { return doctorId; }
    public void setDoctorId(int v)               { this.doctorId = v; }

    public String getDoctorName()                { return doctorName; }
    public void setDoctorName(String v)          { this.doctorName = v; }

    public String getSpeciality()                { return speciality; }
    public void setSpeciality(String v)          { this.speciality = v; }

    public String getLocation()                  { return location; }
    public void setLocation(String v)            { this.location = v; }

    public String getHospitalName()              { return hospitalName; }
    public void setHospitalName(String v)        { this.hospitalName = v; }

    public String getMobileNo()                  { return mobileNo; }
    public void setMobileNo(String v)            { this.mobileNo = v; }

    public String getEmail()                     { return email; }
    public void setEmail(String v)               { this.email = v; }

    public double getChargedPerVisit()           { return chargedPerVisit; }
    public void setChargedPerVisit(double v)     { this.chargedPerVisit = v; }

    public List<AvailabilityDates> getAvailabilityDates()       { return availabilityDates; }
    public void setAvailabilityDates(List<AvailabilityDates> v) { this.availabilityDates = v; }

    public double getAverageRating()             { return averageRating; }
    public void setAverageRating(double v)       { this.averageRating = v; }

    public long getTotalFeedbacks()              { return totalFeedbacks; }
    public void setTotalFeedbacks(long v)        { this.totalFeedbacks = v; }

    public long getTotalAppointments()           { return totalAppointments; }
    public void setTotalAppointments(long v)     { this.totalAppointments = v; }

    public static DoctorDetailDto from(Doctor doc, List<AvailabilityDates> availability,
                                       double avgRating, long feedbackCount, long appointmentCount) {
        DoctorDetailDto dto = new DoctorDetailDto();
        dto.setDoctorId(doc.getDoctorId());
        dto.setDoctorName(doc.getDoctorName());
        dto.setSpeciality(doc.getSpeciality());
        dto.setLocation(doc.getLocation());
        dto.setHospitalName(doc.getHospitalName());
        dto.setMobileNo(doc.getMobileNo());
        dto.setEmail(doc.getEmail());
        dto.setChargedPerVisit(doc.getChargedPerVisit());
        dto.setAvailabilityDates(availability);
        dto.setAverageRating(avgRating);
        dto.setTotalFeedbacks(feedbackCount);
        dto.setTotalAppointments(appointmentCount);
        return dto;
    }
}
