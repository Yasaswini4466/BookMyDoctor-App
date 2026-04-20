package com.mybookmydoctor.controller;

import com.mybookmydoctor.dto.AdminAlertsDto;
import com.mybookmydoctor.dto.AdminDashboardDto;
import com.mybookmydoctor.dto.AdminInsightsDto;
import com.mybookmydoctor.dto.ApiResponse;
import com.mybookmydoctor.dto.ChartDataDto;
import com.mybookmydoctor.entity.Admin;
import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.repository.AppointmentRepository;
import com.mybookmydoctor.repository.AvailabilityDatesRepository;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.FeedbackRepository;
import com.mybookmydoctor.repository.PatientRepository;
import com.mybookmydoctor.service.IAdminService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final IAdminService adminService;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final FeedbackRepository feedbackRepository;
    private final AvailabilityDatesRepository availabilityDatesRepository;

    public AdminController(IAdminService adminService,
                           DoctorRepository doctorRepository,
                           PatientRepository patientRepository,
                           AppointmentRepository appointmentRepository,
                           FeedbackRepository feedbackRepository,
                           AvailabilityDatesRepository availabilityDatesRepository) {
        this.adminService = adminService;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.feedbackRepository = feedbackRepository;
        this.availabilityDatesRepository = availabilityDatesRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardDto>> getDashboardStats() {
        AdminDashboardDto dto = new AdminDashboardDto();
        dto.setTotalDoctors(doctorRepository.count());
        dto.setTotalPatients(patientRepository.count());
        dto.setTotalAppointments(appointmentRepository.count());
        dto.setPendingAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.PENDING));
        dto.setApprovedAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.APPROVED));
        dto.setCompletedAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.COMPLETED));
        dto.setCancelledAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.CANCELLED));
        dto.setRejectedAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.REJECTED));
        dto.setMissedAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.MISSED));
        dto.setTotalFeedbacks(feedbackRepository.count());
        return ResponseEntity.ok(ApiResponse.success("Dashboard stats fetched", dto));
    }

    @GetMapping("/reports")
    public ResponseEntity<ApiResponse<AdminDashboardDto>> getReports() {
        AdminDashboardDto dto = new AdminDashboardDto();
        dto.setTotalDoctors(doctorRepository.count());
        dto.setTotalPatients(patientRepository.count());
        dto.setTotalAppointments(appointmentRepository.count());
        dto.setPendingAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.PENDING));
        dto.setApprovedAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.APPROVED));
        dto.setCompletedAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.COMPLETED));
        dto.setCancelledAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.CANCELLED));
        dto.setRejectedAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.REJECTED));
        dto.setMissedAppointments(appointmentRepository.countByAppointmentStatus(AppointmentStatus.MISSED));
        dto.setTotalFeedbacks(feedbackRepository.count());
        return ResponseEntity.ok(ApiResponse.success("Reports fetched", dto));
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<Admin>> addAdmin(@Valid @RequestBody Admin admin) {
        Admin saved = adminService.addAdmin(admin);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Admin added successfully", saved));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Admin>> viewAdmin(@PathVariable int id) {
        Admin bean = new Admin();
        bean.setAdminId(id);
        Admin admin = adminService.viewAdmin(bean);
        return ResponseEntity.ok(ApiResponse.success("Admin fetched", admin));
    }

    @PutMapping("/update")
    public ResponseEntity<ApiResponse<Admin>> updateAdmin(@Valid @RequestBody Admin admin) {
        Admin updated = adminService.updateAdmin(admin);
        return ResponseEntity.ok(ApiResponse.success("Admin updated successfully", updated));
    }

    @DeleteMapping("/remove/{id}")
    public ResponseEntity<ApiResponse<Admin>> removeAdmin(@PathVariable int id) {
        Admin bean = new Admin();
        bean.setAdminId(id);
        Admin removed = adminService.removeAdmin(bean);
        return ResponseEntity.ok(ApiResponse.success("Admin removed successfully", removed));
    }

    // ── Admin Insights ──

    @GetMapping("/dashboard/insights")
    public ResponseEntity<ApiResponse<AdminInsightsDto>> getInsights() {
        AdminInsightsDto dto = new AdminInsightsDto();

        // Top doctor by appointment count
        List<Object[]> topDoctors = appointmentRepository.findTopDoctors(PageRequest.of(0, 1));
        if (!topDoctors.isEmpty()) {
            Doctor top = (Doctor) topDoctors.get(0)[0];
            dto.setTopDoctorName(top.getDoctorName());
            dto.setTopDoctorSpeciality(top.getSpeciality());
            dto.setTopDoctorAppointments(((Number) topDoctors.get(0)[1]).longValue());
        }

        // Most popular specialty
        List<Object[]> specialties = appointmentRepository.countBySpecialty(PageRequest.of(0, 1));
        if (!specialties.isEmpty()) {
            dto.setPopularSpecialty((String) specialties.get(0)[0]);
            dto.setPopularSpecialtyCount(((Number) specialties.get(0)[1]).longValue());
        }

        return ResponseEntity.ok(ApiResponse.success("Admin insights", dto));
    }

    @GetMapping("/dashboard/monthly-growth")
    public ResponseEntity<ApiResponse<Map<String, List<ChartDataDto>>>> getMonthlyGrowth() {
        LocalDate sixMonthsAgo = LocalDate.now().minusMonths(5).withDayOfMonth(1);

        // Appointments per month
        List<Object[]> aptRaw = appointmentRepository.countMonthlyFromDate(sixMonthsAgo);
        List<ChartDataDto> appointments = aptRaw.stream().map(r -> {
            int yr = ((Number) r[0]).intValue();
            int mo = ((Number) r[1]).intValue();
            String label = Month.of(mo).getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + yr;
            return new ChartDataDto(label, ((Number) r[2]).longValue());
        }).collect(Collectors.toList());

        // Patients registered per month
        List<Object[]> patRaw = patientRepository.countMonthlyRegistrations(
                sixMonthsAgo.atStartOfDay());
        List<ChartDataDto> patients = patRaw.stream().map(r -> {
            int yr = ((Number) r[0]).intValue();
            int mo = ((Number) r[1]).intValue();
            String label = Month.of(mo).getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + yr;
            return new ChartDataDto(label, ((Number) r[2]).longValue());
        }).collect(Collectors.toList());

        Map<String, List<ChartDataDto>> result = new LinkedHashMap<>();
        result.put("appointments", appointments);
        result.put("patients", patients);
        return ResponseEntity.ok(ApiResponse.success("Monthly growth data", result));
    }

    @GetMapping("/dashboard/alerts")
    public ResponseEntity<ApiResponse<AdminAlertsDto>> getAlerts() {
        LocalDate today   = LocalDate.now();
        LocalDate weekAgo = today.minusDays(6);

        AdminAlertsDto dto = new AdminAlertsDto();

        // Pending appointments total
        long pending = appointmentRepository.countByAppointmentStatus(AppointmentStatus.PENDING);
        dto.setPendingAppointmentsCount(pending);
        dto.setPendingOverThreshold(pending > 10);

        // Missed this week
        long missedWeek = appointmentRepository.countByStatusAndDateRange(
                AppointmentStatus.MISSED, weekAgo, today);
        dto.setMissedThisWeek(missedWeek);

        // Cancelled this week
        long cancelledWeek = appointmentRepository.countByStatusAndDateRange(
                AppointmentStatus.CANCELLED, weekAgo, today);
        dto.setCancelledThisWeek(cancelledWeek);
        long totalWeek = appointmentRepository.countByStatusAndDateRange(
                AppointmentStatus.APPROVED, weekAgo, today)
                + appointmentRepository.countByStatusAndDateRange(
                        AppointmentStatus.COMPLETED, weekAgo, today)
                + cancelledWeek + missedWeek;
        dto.setHighCancellationRate(totalWeek > 0 && (cancelledWeek * 100.0 / totalWeek) > 30);

        // Doctors with no availability set
        long totalDoctors = doctorRepository.count();
        long doctorsWithAvailability = availabilityDatesRepository.count() > 0
                ? doctorRepository.findAll().stream()
                    .filter(d -> !availabilityDatesRepository.findByDoctor(d).isEmpty())
                    .count()
                : 0;
        dto.setDoctorsWithNoAvailability(totalDoctors - doctorsWithAvailability);

        return ResponseEntity.ok(ApiResponse.success("System alerts", dto));
    }
}
