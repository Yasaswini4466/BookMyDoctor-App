package com.mybookmydoctor.controller;

import com.mybookmydoctor.dto.ApiResponse;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.service.IPatientService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/patients")
public class PatientController {

    private final IPatientService patientService;

    public PatientController(IPatientService patientService) {
        this.patientService = patientService;
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<Patient>> addPatient(@Valid @RequestBody Patient patient) {
        Patient saved = patientService.addPatient(patient);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Patient registered successfully", saved));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<List<Patient>>> getAllPatients() {
        List<Patient> patients = patientService.getAllPatient();
        return ResponseEntity.ok(ApiResponse.success("Patients fetched", patients));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    public ResponseEntity<ApiResponse<Patient>> getPatient(@PathVariable int id) {
        Patient bean = new Patient();
        bean.setPatientId(id);
        Patient patient = patientService.getPatient(bean);
        return ResponseEntity.ok(ApiResponse.success("Patient fetched", patient));
    }

    @PutMapping("/update")
    @PreAuthorize("hasAnyRole('ADMIN','PATIENT')")
    public ResponseEntity<ApiResponse<Patient>> updatePatient(@Valid @RequestBody Patient patient) {
        Patient updated = patientService.updatePatientDetails(patient);
        return ResponseEntity.ok(ApiResponse.success("Patient updated successfully", updated));
    }

    @DeleteMapping("/remove/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Patient>> removePatient(@PathVariable int id) {
        Patient bean = new Patient();
        bean.setPatientId(id);
        Patient removed = patientService.removePatientDetails(bean);
        return ResponseEntity.ok(ApiResponse.success("Patient removed successfully", removed));
    }

    @GetMapping("/by-doctor/{doctorId}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<List<Patient>>> getPatientsByDoctor(@PathVariable int doctorId) {
        Doctor doc = new Doctor();
        doc.setDoctorId(doctorId);
        List<Patient> patients = patientService.getPatientListByDoctor(doc);
        return ResponseEntity.ok(ApiResponse.success("Patients by doctor fetched", patients));
    }

    @GetMapping("/by-date")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<ApiResponse<List<Patient>>> getPatientsByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<Patient> patients = patientService.getPatientListByDate(date);
        return ResponseEntity.ok(ApiResponse.success("Patients by date fetched", patients));
    }
}
