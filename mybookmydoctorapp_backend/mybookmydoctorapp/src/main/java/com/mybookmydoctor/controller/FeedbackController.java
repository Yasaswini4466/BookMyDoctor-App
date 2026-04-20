package com.mybookmydoctor.controller;

import com.mybookmydoctor.dto.ApiResponse;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Feedback;
import com.mybookmydoctor.service.IFeedbackService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/feedbacks")
public class FeedbackController {

    private final IFeedbackService feedbackService;

    public FeedbackController(IFeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping("/add")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<Feedback>> addFeedback(@Valid @RequestBody Feedback feedback) {
        Feedback saved = feedbackService.addFeedback(feedback);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Feedback submitted successfully", saved));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    public ResponseEntity<ApiResponse<Feedback>> getFeedback(@PathVariable int id) {
        Feedback bean = new Feedback();
        bean.setFeedbackId(id);
        Feedback feedback = feedbackService.getFeedback(bean);
        return ResponseEntity.ok(ApiResponse.success("Feedback fetched", feedback));
    }

    @GetMapping("/doctor/{doctorId}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','PATIENT')")
    public ResponseEntity<ApiResponse<List<Feedback>>> getAllFeedbacksForDoctor(
            @PathVariable int doctorId) {
        Doctor doc = new Doctor();
        doc.setDoctorId(doctorId);
        List<Feedback> feedbacks = feedbackService.getAllFeedbacks(doc);
        return ResponseEntity.ok(ApiResponse.success("Feedbacks fetched", feedbacks));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Feedback>>> getAllFeedbacks() {
        List<Feedback> feedbacks = feedbackService.getAllFeedbacks();
        return ResponseEntity.ok(ApiResponse.success("All feedbacks fetched", feedbacks));
    }

    /**
     * Returns feedback slot info for a patient-doctor pair:
     * { completedVisits, feedbacksGiven, remainingSlots }
     */
    @GetMapping("/slots/{patientId}/{doctorId}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> getFeedbackSlots(
            @PathVariable int patientId, @PathVariable int doctorId) {
        int[] slots = feedbackService.getFeedbackSlots(patientId, doctorId);
        Map<String, Integer> result = new HashMap<>();
        result.put("completedVisits", slots[0]);
        result.put("feedbacksGiven",  slots[1]);
        result.put("remainingSlots",  Math.max(0, slots[0] - slots[1]));
        return ResponseEntity.ok(ApiResponse.success("Feedback slots fetched", result));
    }
}
