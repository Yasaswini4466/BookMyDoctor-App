package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface AvailabilityDatesRepository extends JpaRepository<AvailabilityDates, Integer> {
    List<AvailabilityDates> findByDoctor(Doctor doctor);
    List<AvailabilityDates> findByDoctorDoctorId(int doctorId);
    List<AvailabilityDates> findByDoctorAndFromDateLessThanEqualAndEndDateGreaterThanEqual(
            Doctor doctor, LocalDate date1, LocalDate date2);
    List<AvailabilityDates> findByDoctorDoctorIdOrderByFromDateAsc(int doctorId);
    void deleteByAvailabilityIdAndDoctorDoctorId(int availabilityId, int doctorId);
}
