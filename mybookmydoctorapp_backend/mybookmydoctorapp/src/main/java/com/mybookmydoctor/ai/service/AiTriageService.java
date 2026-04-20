package com.mybookmydoctor.ai.service;

import com.mybookmydoctor.ai.dto.AiDoctorDto;
import com.mybookmydoctor.repository.DoctorRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Handles triage-related database operations:
 * - Searching doctors by specialty after the AI suggests it.
 * (The actual specialty suggestion work is done by the LLM in AiChatService.)
 */
@Service
public class AiTriageService {

    private final DoctorRepository    doctorRepository;
    private final AiBookingService    bookingService; // reuse doctor → DTO mapper

    public AiTriageService(DoctorRepository doctorRepository,
                           AiBookingService bookingService) {
        this.doctorRepository = doctorRepository;
        this.bookingService   = bookingService;
    }

    /**
     * Returns doctors matching any of the suggested specialties.
     * Limited to 5 results to keep the UI clean.
     */
    public List<AiDoctorDto> findDoctorsBySpecialties(List<String> specialties, String location) {
        // Use a map keyed on doctorId to deduplicate
        java.util.Map<Integer, AiDoctorDto> seen = new java.util.LinkedHashMap<>();
        specialties.stream()
                .flatMap(spec -> bookingService.searchDoctors(spec, location, null).stream())
                .forEach(d -> seen.putIfAbsent(d.getDoctorId(), d));
        return seen.values().stream().limit(5).collect(Collectors.toList());
    }
}
