package com.mybookmydoctor.controller;

import com.mybookmydoctor.dto.ApiResponse;
import com.mybookmydoctor.dto.DoctorDetailDto;
import com.mybookmydoctor.dto.DoctorPerformanceDto;
import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.AppointmentRepository;
import com.mybookmydoctor.repository.AvailabilityDatesRepository;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.FeedbackRepository;
import com.mybookmydoctor.service.IAppointmentService;
import com.mybookmydoctor.service.IDoctorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/doctors")
public class DoctorController {

    private final IDoctorService doctorService;
    private final IAppointmentService appointmentService;
    private final DoctorRepository doctorRepository;
    private final AvailabilityDatesRepository availabilityDatesRepository;
    private final FeedbackRepository feedbackRepository;
    private final AppointmentRepository appointmentRepository;

    public DoctorController(IDoctorService doctorService,
                            IAppointmentService appointmentService,
                            DoctorRepository doctorRepository,
                            AvailabilityDatesRepository availabilityDatesRepository,
                            FeedbackRepository feedbackRepository,
                            AppointmentRepository appointmentRepository) {
        this.doctorService = doctorService;
        this.appointmentService = appointmentService;
        this.doctorRepository = doctorRepository;
        this.availabilityDatesRepository = availabilityDatesRepository;
        this.feedbackRepository = feedbackRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @PostMapping("/add")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Doctor>> addDoctor(@Valid @RequestBody Doctor doctor) {
        Doctor saved = doctorService.addDoctor(doctor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Doctor added successfully", saved));
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<Doctor>>> getAllDoctors() {
        List<Doctor> doctors = doctorService.getDoctorList();
        return ResponseEntity.ok(ApiResponse.success("Doctors fetched", doctors));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Doctor>> getDoctor(@PathVariable int id) {
        Doctor doc = new Doctor();
        doc.setDoctorId(id);
        Doctor doctor = doctorService.getDoctor(doc);
        return ResponseEntity.ok(ApiResponse.success("Doctor fetched", doctor));
    }

    @GetMapping("/speciality/{speciality}")
    public ResponseEntity<ApiResponse<List<Doctor>>> getDoctorsBySpeciality(
            @PathVariable String speciality) {
        List<Doctor> doctors = doctorService.getDoctorList(speciality);
        return ResponseEntity.ok(ApiResponse.success("Doctors by speciality fetched", doctors));
    }

    @PutMapping("/update")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<Doctor>> updateDoctor(@RequestBody Doctor doctor) {
        Doctor updated = doctorService.updateDoctorProfile(doctor);
        return ResponseEntity.ok(ApiResponse.success("Doctor updated successfully", updated));
    }

    @DeleteMapping("/remove/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Doctor>> removeDoctor(@PathVariable int id) {
        Doctor doc = new Doctor();
        doc.setDoctorId(id);
        Doctor removed = doctorService.removeDoctor(doc);
        return ResponseEntity.ok(ApiResponse.success("Doctor removed successfully", removed));
    }

    @PostMapping("/availability/add")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<AvailabilityDates>> addAvailability(
            @Valid @RequestBody AvailabilityDates availabilityDates) {
        AvailabilityDates saved = doctorService.addAvailability(availabilityDates);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Availability added", saved));
    }

    @PutMapping("/availability/update")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<AvailabilityDates>> updateAvailability(
            @Valid @RequestBody AvailabilityDates availabilityDates) {
        AvailabilityDates updated = doctorService.updateAvailability(availabilityDates);
        return ResponseEntity.ok(ApiResponse.success("Availability updated", updated));
    }

    @GetMapping("/{id}/detail")
    public ResponseEntity<ApiResponse<DoctorDetailDto>> getDoctorDetail(@PathVariable int id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", id));
        List<AvailabilityDates> availability = availabilityDatesRepository.findByDoctor(doctor);
        double avgRating      = feedbackRepository.findAverageRatingByDoctor(doctor);
        long   feedbackCount  = feedbackRepository.countByDoctor(doctor);
        long   appointmentCnt = appointmentRepository.countByDoctor(doctor);
        DoctorDetailDto dto = DoctorDetailDto.from(doctor, availability, avgRating, feedbackCount, appointmentCnt);
        return ResponseEntity.ok(ApiResponse.success("Doctor detail fetched", dto));
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<ApiResponse<List<AvailabilityDates>>> getDoctorAvailability(
            @PathVariable int id) {
        List<AvailabilityDates> availability = doctorService.getAvailabilityByDoctorId(id);
        return ResponseEntity.ok(ApiResponse.success("Doctor availability fetched", availability));
    }

    // ── Doctor "my" endpoints (uses JWT to resolve doctor) ──

    @GetMapping("/my/profile")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<Doctor>> getMyProfile(Authentication authentication) {
        Doctor doctor = doctorService.getDoctorByEmail(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Doctor profile fetched", doctor));
    }

    @GetMapping("/my/availability")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<AvailabilityDates>>> getMyAvailability(
            Authentication authentication) {
        Doctor doctor = doctorService.getDoctorByEmail(authentication.getName());
        List<AvailabilityDates> availability = doctorService.getAvailabilityByDoctorId(doctor.getDoctorId());
        return ResponseEntity.ok(ApiResponse.success("Doctor availability fetched", availability));
    }

    @PostMapping("/my/availability")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<AvailabilityDates>> addMyAvailability(
            @Valid @RequestBody AvailabilityDates availabilityDates,
            Authentication authentication) {
        Doctor doctor = doctorService.getDoctorByEmail(authentication.getName());
        availabilityDates.setDoctor(doctor);
        AvailabilityDates saved = doctorService.addAvailability(availabilityDates);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Availability added", saved));
    }

    @PutMapping("/my/availability")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<AvailabilityDates>> updateMyAvailability(
            @Valid @RequestBody AvailabilityDates availabilityDates,
            Authentication authentication) {
        Doctor doctor = doctorService.getDoctorByEmail(authentication.getName());
        availabilityDates.setDoctor(doctor);
        AvailabilityDates updated = doctorService.updateAvailability(availabilityDates);
        return ResponseEntity.ok(ApiResponse.success("Availability updated", updated));
    }

    @DeleteMapping("/my/availability/{availabilityId}")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<Void>> deleteMyAvailability(
            @PathVariable int availabilityId,
            Authentication authentication) {
        Doctor doctor = doctorService.getDoctorByEmail(authentication.getName());
        doctorService.deleteAvailability(availabilityId, doctor.getDoctorId());
        return ResponseEntity.ok(ApiResponse.success("Availability deleted"));
    }

    @GetMapping("/my/appointments")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getMyAppointments(
            Authentication authentication) {
        Doctor doctor = doctorService.getDoctorByEmail(authentication.getName());
        List<Appointment> appointments = appointmentService.getAppointments(doctor);
        return ResponseEntity.ok(ApiResponse.success("Doctor appointments fetched", appointments));
    }

    @GetMapping("/{id}/performance")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<DoctorPerformanceDto>> getDoctorPerformance(@PathVariable int id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", id));
        long total     = appointmentRepository.countByDoctor(doctor);
        long completed = appointmentRepository.countByDoctorAndAppointmentStatus(doctor, AppointmentStatus.COMPLETED);
        long missed    = appointmentRepository.countByDoctorAndAppointmentStatus(doctor, AppointmentStatus.MISSED);
        double avgRating    = feedbackRepository.findAverageRatingByDoctor(doctor);
        long   feedbackCount = feedbackRepository.countByDoctor(doctor);
        double completionRate = total == 0 ? 0.0 : Math.round((completed * 100.0 / total) * 10.0) / 10.0;
        DoctorPerformanceDto dto = new DoctorPerformanceDto();
        dto.setTotalAppointments(total);
        dto.setCompletedAppointments(completed);
        dto.setMissedAppointments(missed);
        dto.setAvgRating(Math.round(avgRating * 10.0) / 10.0);
        dto.setTotalFeedbacks(feedbackCount);
        dto.setCompletionRate(completionRate);
        return ResponseEntity.ok(ApiResponse.success("Doctor performance metrics", dto));
    }
}
