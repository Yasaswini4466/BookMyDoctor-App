package com.mybookmydoctor.controller;

import com.mybookmydoctor.dto.ApiResponse;
import com.mybookmydoctor.dto.AppointmentStatsDto;
import com.mybookmydoctor.dto.AppointmentStatusDto;
import com.mybookmydoctor.dto.ChartDataDto;
import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.AppointmentRepository;
import com.mybookmydoctor.repository.DoctorRepository;
import com.mybookmydoctor.repository.PatientRepository;
import com.mybookmydoctor.service.IAppointmentService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {

    private static final Logger log = LoggerFactory.getLogger(AppointmentController.class);

    private final IAppointmentService   appointmentService;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository     patientRepository;
    private final DoctorRepository      doctorRepository;

    public AppointmentController(IAppointmentService appointmentService,
                                 AppointmentRepository appointmentRepository,
                                 PatientRepository patientRepository,
                                 DoctorRepository doctorRepository) {
        this.appointmentService    = appointmentService;
        this.appointmentRepository = appointmentRepository;
        this.patientRepository     = patientRepository;
        this.doctorRepository      = doctorRepository;
    }

    @PostMapping("/book")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<Appointment>> bookAppointment(
            @Valid @RequestBody Appointment appointment) {
        Appointment saved = appointmentService.addAppointment(appointment);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Appointment booked successfully. Status: PENDING", saved));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getAllAppointments() {
        List<Appointment> appointments = appointmentService.getAllAppointments();
        return ResponseEntity.ok(ApiResponse.success("All appointments fetched", appointments));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    public ResponseEntity<ApiResponse<Appointment>> getAppointment(@PathVariable int id) {
        Appointment appointment = appointmentService.getAppointment(id);
        return ResponseEntity.ok(ApiResponse.success("Appointment fetched", appointment));
    }

    @GetMapping("/doctor/{doctorId}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getAppointmentsByDoctor(
            @PathVariable int doctorId) {
        Doctor doc = new Doctor();
        doc.setDoctorId(doctorId);
        List<Appointment> appointments = appointmentService.getAppointments(doc);
        return ResponseEntity.ok(ApiResponse.success("Doctor appointments fetched", appointments));
    }

    @GetMapping("/patient/{patientId}")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getAppointmentsByPatient(
            @PathVariable int patientId) {
        Patient pat = new Patient();
        pat.setPatientId(patientId);
        List<Appointment> appointments = appointmentService.getAppointments(pat);
        return ResponseEntity.ok(ApiResponse.success("Patient appointments fetched", appointments));
    }

    @GetMapping("/date")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getAppointmentsByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<Appointment> appointments = appointmentService.getAppointments(date);
        return ResponseEntity.ok(ApiResponse.success("Appointments by date fetched", appointments));
    }

    @PutMapping("/status/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<Appointment>> updateStatus(
            @PathVariable int id,
            @Valid @RequestBody AppointmentStatusDto dto) {
        log.info(">>> updateStatus called: appointmentId={}, status={}, remark={}", id, dto.getStatus(), dto.getRemark());
        Appointment updated = appointmentService.updateAppointmentStatus(
                id, dto.getStatus(), dto.getRemark());
        return ResponseEntity.ok(
                ApiResponse.success("Appointment status updated to " + dto.getStatus(), updated));
    }

    @PutMapping("/update")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<Appointment>> updateAppointment(
            @Valid @RequestBody Appointment appointment) {
        Appointment updated = appointmentService.updateAppointment(appointment);
        return ResponseEntity.ok(ApiResponse.success("Appointment updated", updated));
    }

    @DeleteMapping("/cancel/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    public ResponseEntity<ApiResponse<Appointment>> cancelAppointment(@PathVariable int id) {
        Appointment cancelled = appointmentService.updateAppointmentStatus(
                id, Appointment.AppointmentStatus.CANCELLED, "Cancelled by user");
        return ResponseEntity.ok(ApiResponse.success("Appointment cancelled", cancelled));
    }

    @DeleteMapping("/delete/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Appointment>> deleteAppointment(@PathVariable int id) {
        Appointment deleted = appointmentService.deleteAppointment(id);
        return ResponseEntity.ok(ApiResponse.success("Appointment deleted", deleted));
    }

    @GetMapping("/patient/{patientId}/stats")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<AppointmentStatsDto>> getPatientStats(
            @PathVariable int patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new com.mybookmydoctor.exception.ResourceNotFoundException(
                        "Patient", "patientId", patientId));
        long total     = appointmentRepository.countByPatient(patient);
        long pending   = appointmentRepository.countByPatientAndAppointmentStatus(patient, AppointmentStatus.PENDING);
        long approved  = appointmentRepository.countByPatientAndAppointmentStatus(patient, AppointmentStatus.APPROVED);
        long completed = appointmentRepository.countByPatientAndAppointmentStatus(patient, AppointmentStatus.COMPLETED);
        long cancelled = appointmentRepository.countByPatientAndAppointmentStatus(patient, AppointmentStatus.CANCELLED);
        long rejected  = appointmentRepository.countByPatientAndAppointmentStatus(patient, AppointmentStatus.REJECTED);
        long missed    = appointmentRepository.countByPatientAndAppointmentStatus(patient, AppointmentStatus.MISSED);
        AppointmentStatsDto stats = new AppointmentStatsDto(total, pending, approved, completed, cancelled, rejected, missed);
        return ResponseEntity.ok(ApiResponse.success("Patient appointment stats", stats));
    }

    @GetMapping("/doctor/{doctorId}/stats")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<AppointmentStatsDto>> getDoctorStats(
            @PathVariable int doctorId) {
        Doctor doctor = new Doctor();
        doctor.setDoctorId(doctorId);
        long total     = appointmentRepository.countByDoctor(doctor);
        long pending   = appointmentRepository.countByDoctorAndAppointmentStatus(doctor, AppointmentStatus.PENDING);
        long approved  = appointmentRepository.countByDoctorAndAppointmentStatus(doctor, AppointmentStatus.APPROVED);
        long completed = appointmentRepository.countByDoctorAndAppointmentStatus(doctor, AppointmentStatus.COMPLETED);
        long cancelled = appointmentRepository.countByDoctorAndAppointmentStatus(doctor, AppointmentStatus.CANCELLED);
        long rejected  = appointmentRepository.countByDoctorAndAppointmentStatus(doctor, AppointmentStatus.REJECTED);
        long missed    = appointmentRepository.countByDoctorAndAppointmentStatus(doctor, AppointmentStatus.MISSED);
        AppointmentStatsDto stats = new AppointmentStatsDto(total, pending, approved, completed, cancelled, rejected, missed);
        return ResponseEntity.ok(ApiResponse.success("Doctor appointment stats", stats));
    }

    // ── Patient Dashboard ──

    @GetMapping("/patient/{patientId}/upcoming")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<Appointment>> getUpcomingAppointment(@PathVariable int patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", patientId));
        List<Appointment> results = appointmentRepository.findUpcomingByPatient(
                patient, LocalDate.now(), PageRequest.of(0, 1));
        Appointment next = results.isEmpty() ? null : results.get(0);
        return ResponseEntity.ok(ApiResponse.success("Upcoming appointment", next));
    }

    @GetMapping("/patient/{patientId}/history-chart")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<List<ChartDataDto>>> getPatientHistoryChart(@PathVariable int patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", patientId));
        LocalDate to   = LocalDate.now();
        LocalDate from = to.minusDays(29);
        List<Object[]> raw = appointmentRepository.countByPatientPerDay(patient, from, to);
        List<ChartDataDto> chart = raw.stream()
                .map(r -> new ChartDataDto(r[0].toString(), ((Number) r[1]).longValue()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Patient appointment history chart", chart));
    }

    @GetMapping("/patient/{patientId}/recent-doctors")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<List<Doctor>>> getRecentDoctors(@PathVariable int patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", patientId));
        List<Appointment> appointments = appointmentRepository.findByPatientOrderByAppointmentDateDesc(patient);
        List<Doctor> recentDoctors = new ArrayList<>();
        Set<Integer> seen = new LinkedHashSet<>();
        for (Appointment a : appointments) {
            if (seen.add(a.getDoctor().getDoctorId())) {
                recentDoctors.add(a.getDoctor());
                if (recentDoctors.size() == 3) break;
            }
        }
        return ResponseEntity.ok(ApiResponse.success("Recent doctors", recentDoctors));
    }

    @GetMapping("/patient/{patientId}/pending-feedback")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getPendingFeedback(@PathVariable int patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", patientId));
        List<Appointment> pending = appointmentRepository.findCompletedWithoutFeedbackByPatient(patient);
        return ResponseEntity.ok(ApiResponse.success("Completed appointments awaiting feedback", pending));
    }

    @GetMapping("/patient/{patientId}/monthly-summary")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPatientMonthlySummary(@PathVariable int patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient", "patientId", patientId));
        LocalDate firstOfMonth = LocalDate.now().withDayOfMonth(1);
        LocalDate today = LocalDate.now();
        long visitsThisMonth = appointmentRepository.countByPatientAndDateRange(patient, firstOfMonth, today);
        List<Object[]> specialties = appointmentRepository.findMostVisitedSpecialtyByPatient(
                patient, PageRequest.of(0, 1));
        String topSpecialty = specialties.isEmpty() ? null : (String) specialties.get(0)[0];
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("visitsThisMonth", visitsThisMonth);
        summary.put("mostVisitedSpecialty", topSpecialty);
        return ResponseEntity.ok(ApiResponse.success("Patient monthly summary", summary));
    }

    // ── Doctor Dashboard ──

    @GetMapping("/doctor/{doctorId}/today")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getTodaySchedule(@PathVariable int doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doctorId));
        List<Appointment> schedule = appointmentRepository.findTodayByDoctor(doctor, LocalDate.now());
        return ResponseEntity.ok(ApiResponse.success("Today's schedule", schedule));
    }

    @GetMapping("/doctor/{doctorId}/weekly-trend")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<List<ChartDataDto>>> getDoctorWeeklyTrend(@PathVariable int doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doctorId));
        LocalDate today = LocalDate.now();
        LocalDate weekAgo = today.minusDays(6);
        List<Object[]> raw = appointmentRepository.countByDoctorPerDay(doctor, weekAgo, today);
        Map<LocalDate, Long> countsMap = new LinkedHashMap<>();
        for (LocalDate d = weekAgo; !d.isAfter(today); d = d.plusDays(1)) countsMap.put(d, 0L);
        raw.forEach(r -> countsMap.put((LocalDate) r[0], ((Number) r[1]).longValue()));
        List<ChartDataDto> chart = countsMap.entrySet().stream()
                .map(e -> new ChartDataDto(
                        e.getKey().getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH)
                                + " " + e.getKey().getDayOfMonth(),
                        e.getValue()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Weekly appointment trend", chart));
    }

    @GetMapping("/doctor/{doctorId}/pending-requests")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getDoctorPendingRequests(@PathVariable int doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doctorId));
        List<Appointment> pending = appointmentRepository.findPendingByDoctor(doctor);
        return ResponseEntity.ok(ApiResponse.success("Pending appointment requests", pending));
    }
}
