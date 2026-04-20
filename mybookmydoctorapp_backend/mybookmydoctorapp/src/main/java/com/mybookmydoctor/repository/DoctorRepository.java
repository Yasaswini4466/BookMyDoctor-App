package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Integer> {
    Optional<Doctor> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByMobileNo(String mobileNo);
    List<Doctor> findBySpecialityIgnoreCase(String speciality);
    List<Doctor> findByHospitalNameIgnoreCase(String hospitalName);
    List<Doctor> findByDoctorNameContainingIgnoreCase(String name);

    // ── AI feature queries ────────────────────────────────────────────────────
    List<Doctor> findBySpecialityContainingIgnoreCase(String speciality);
    List<Doctor> findByLocationContainingIgnoreCase(String location);

    @Query("SELECT d FROM Doctor d WHERE LOWER(d.speciality) LIKE LOWER(CONCAT('%', :speciality, '%')) " +
           "AND LOWER(d.location) LIKE LOWER(CONCAT('%', :location, '%'))")
    List<Doctor> findBySpecialityAndLocation(@Param("speciality") String speciality,
                                             @Param("location") String location);
}
