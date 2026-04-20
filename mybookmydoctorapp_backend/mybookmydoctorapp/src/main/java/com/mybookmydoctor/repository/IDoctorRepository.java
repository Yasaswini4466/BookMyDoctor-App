package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;
import java.util.List;

public interface IDoctorRepository {
    Doctor addDoctor(Doctor bean);
    Doctor updateDoctorProfile(Doctor bean);
    AvailabilityDates addAvailability(AvailabilityDates bean);
    AvailabilityDates updateAvailability(AvailabilityDates bean);
    void deleteAvailability(int availabilityId, int doctorId);
    List<AvailabilityDates> getAvailabilityByDoctorId(int doctorId);
    Doctor getDoctor(Doctor doc);
    Doctor removeDoctor(Doctor doc);
    List<Doctor> getDoctorList();
    List<Doctor> getDoctorList(String speciality);
}
