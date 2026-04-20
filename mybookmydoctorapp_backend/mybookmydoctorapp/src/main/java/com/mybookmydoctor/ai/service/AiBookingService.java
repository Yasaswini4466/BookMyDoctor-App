package com.mybookmydoctor.ai.service;

import com.mybookmydoctor.ai.dto.AiDoctorDto;
import com.mybookmydoctor.ai.dto.AiSlotDto;
import com.mybookmydoctor.ai.entity.AppointmentDraft;
import com.mybookmydoctor.ai.entity.AiConversation;
import com.mybookmydoctor.ai.repository.AppointmentDraftRepository;
import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.AppointmentRepository;
import com.mybookmydoctor.repository.AvailabilityDatesRepository;
import com.mybookmydoctor.repository.DoctorRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Handles all data operations for the AI booking assistant:
 *  - Doctor search
 *  - Slot retrieval
 *  - Draft creation
 *  - Draft confirmation (converts draft → actual Appointment)
 *  - Appointment cancellation via the AI assistant
 */
@Service
public class AiBookingService {

    private static final Logger log = LoggerFactory.getLogger(AiBookingService.class);

    private final DoctorRepository            doctorRepository;
    private final AvailabilityDatesRepository availabilityRepo;
    private final AppointmentRepository       appointmentRepository;
    private final AppointmentDraftRepository  draftRepository;

    public AiBookingService(DoctorRepository doctorRepository,
                            AvailabilityDatesRepository availabilityRepo,
                            AppointmentRepository appointmentRepository,
                            AppointmentDraftRepository draftRepository) {
        this.doctorRepository     = doctorRepository;
        this.availabilityRepo     = availabilityRepo;
        this.appointmentRepository = appointmentRepository;
        this.draftRepository      = draftRepository;
    }

    // ─────────────────────────────── Doctor Search ────────────────────────────

    /**
     * Search doctors by specialty and/or location.
     * Both parameters are optional; if neither is provided, returns all doctors (capped at 10).
     */
    public List<AiDoctorDto> searchDoctors(String specialty, String location, String doctorName) {
        List<Doctor> doctors;

        if (doctorName != null && !doctorName.isBlank()) {
            doctors = doctorRepository.findByDoctorNameContainingIgnoreCase(doctorName.trim());
        } else if (specialty != null && !specialty.isBlank() &&
                   location != null && !location.isBlank()) {
            doctors = doctorRepository.findBySpecialityAndLocation(
                    specialty.trim(), location.trim());
        } else if (specialty != null && !specialty.isBlank()) {
            doctors = doctorRepository.findBySpecialityContainingIgnoreCase(specialty.trim());
        } else if (location != null && !location.isBlank()) {
            doctors = doctorRepository.findByLocationContainingIgnoreCase(location.trim());
        } else {
            doctors = doctorRepository.findAll();
        }

        return doctors.stream()
                .limit(10)
                .map(this::toAiDoctorDto)
                .collect(Collectors.toList());
    }

    private AiDoctorDto toAiDoctorDto(Doctor d) {
        boolean available = !availabilityRepo.findByDoctorDoctorId(d.getDoctorId()).isEmpty();
        return new AiDoctorDto(
                d.getDoctorId(),
                d.getDoctorName(),
                d.getSpeciality(),
                d.getLocation(),
                d.getHospitalName(),
                d.getChargedPerVisit(),
                available
        );
    }

    // ─────────────────────────────── Slot Retrieval ───────────────────────────

    /**
     * Returns available date-time windows for a doctor in the next 14 days
     * (or for a specific date if supplied).
     */
    public List<AiSlotDto> getSlotsForDoctor(int doctorId, String preferredDateStr) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doctorId));

        LocalDate from = LocalDate.now();
        LocalDate to   = from.plusDays(14);

        if (preferredDateStr != null && !preferredDateStr.isBlank()) {
            try {
                LocalDate preferred = LocalDate.parse(preferredDateStr);
                from = preferred;
                to   = preferred;
            } catch (DateTimeParseException e) {
                log.warn("Could not parse preferredDate '{}', falling back to 14-day window", preferredDateStr);
            }
        }

        List<AvailabilityDates> slots =
                availabilityRepo.findByDoctorAndFromDateLessThanEqualAndEndDateGreaterThanEqual(
                        doctor, to, from);

        List<AiSlotDto> result = new ArrayList<>();
        for (AvailabilityDates slot : slots) {
            // Expand availability windows into individual dates
            LocalDate cursor = slot.getFromDate().isBefore(from) ? from : slot.getFromDate();
            LocalDate end    = slot.getEndDate().isAfter(to) ? to : slot.getEndDate();
            while (!cursor.isAfter(end)) {
                result.add(new AiSlotDto(
                        doctor.getDoctorId(),
                        doctor.getDoctorName(),
                        doctor.getHospitalName(),
                        cursor,
                        slot.getStartTime(),
                        slot.getEndTime(),
                        slot.getShiftType().name()
                ));
                cursor = cursor.plusDays(1);
                if (result.size() >= 7) break; // cap to 7 slots for readability
            }
            if (result.size() >= 7) break;
        }
        return result;
    }

    // ─────────────────────────────── Booking Draft ────────────────────────────

    /**
     * Creates a pending AppointmentDraft (not yet a real appointment).
     * The patient must confirm before it becomes a real appointment.
     */
    @Transactional
    public AppointmentDraft createDraft(Patient patient, int doctorId,
                                        String preferredDateStr, String preferredTimeStr,
                                        AiConversation conversation) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor", "doctorId", doctorId));

        LocalDate date = LocalDate.now().plusDays(1); // default to tomorrow
        if (preferredDateStr != null && !preferredDateStr.isBlank()) {
            try { date = LocalDate.parse(preferredDateStr); }
            catch (DateTimeParseException e) {
                log.warn("Ignored unparseable preferred date '{}'", preferredDateStr);
            }
        }
        if (date.isBefore(LocalDate.now())) {
            date = LocalDate.now().plusDays(1);
        }

        LocalTime time = null;
        if (preferredTimeStr != null && !preferredTimeStr.isBlank()) {
            try { time = LocalTime.parse(preferredTimeStr); }
            catch (DateTimeParseException e) {
                log.warn("Ignored unparseable preferred time '{}'", preferredTimeStr);
            }
        }

        // Expire any existing pending drafts for this patient+doctor
        draftRepository.findByPatientAndStatus(patient, AppointmentDraft.DraftStatus.PENDING_CONFIRMATION)
                .forEach(d -> {
                    d.setStatus(AppointmentDraft.DraftStatus.EXPIRED);
                    draftRepository.save(d);
                });

        AppointmentDraft draft = new AppointmentDraft();
        draft.setPatient(patient);
        draft.setDoctor(doctor);
        draft.setPreferredDate(date);
        draft.setPreferredTime(time);
        draft.setConversation(conversation);
        draft.setStatus(AppointmentDraft.DraftStatus.PENDING_CONFIRMATION);

        return draftRepository.save(draft);
    }

    // ─────────────────────────────── Confirm Booking ──────────────────────────

    /**
     * Converts an approved AppointmentDraft into a real Appointment.
     * Verifies patient ownership before confirming.
     */
    @Transactional
    public Appointment confirmDraft(int draftId, Patient patient) {
        AppointmentDraft draft = draftRepository.findByDraftIdAndPatient(draftId, patient)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Booking draft not found or does not belong to this patient."));

        if (draft.getStatus() != AppointmentDraft.DraftStatus.PENDING_CONFIRMATION) {
            throw new ResourceNotFoundException(
                    "This booking draft is no longer active (status: " + draft.getStatus() + ").");
        }

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(draft.getDoctor());
        appointment.setAppointmentDate(draft.getPreferredDate());
        appointment.setAppointmentTime(draft.getPreferredTime());
        appointment.setAppointmentStatus(Appointment.AppointmentStatus.PENDING);

        Appointment saved = appointmentRepository.save(appointment);

        draft.setStatus(AppointmentDraft.DraftStatus.CONFIRMED);
        draftRepository.save(draft);

        log.info("AI booking confirmed: appointmentId={} patientId={} doctorId={}",
                saved.getAppointmentId(), patient.getPatientId(), draft.getDoctor().getDoctorId());

        return saved;
    }

    // ─────────────────────────────── Cancel via AI ────────────────────────────

    /**
     * Returns the patient's upcoming appointments for cancel/reschedule UI.
     */
    public List<Appointment> getPatientUpcomingAppointments(Patient patient) {
        return appointmentRepository.findByPatient(patient).stream()
                .filter(a -> a.getAppointmentDate() != null &&
                             !a.getAppointmentDate().isBefore(LocalDate.now()) &&
                             a.getAppointmentStatus() != Appointment.AppointmentStatus.CANCELLED &&
                             a.getAppointmentStatus() != Appointment.AppointmentStatus.COMPLETED &&
                             a.getAppointmentStatus() != Appointment.AppointmentStatus.REJECTED)
                .collect(Collectors.toList());
    }

    /**
     * Cancels an appointment after verifying the patient owns it.
     */
    @Transactional
    public Appointment cancelAppointment(int appointmentId, Patient patient) {
        Appointment appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", "id", appointmentId));

        if (appt.getPatient().getPatientId() != patient.getPatientId()) {
            throw new ResourceNotFoundException("Appointment not found for this patient.");
        }
        if (appt.getAppointmentStatus() == Appointment.AppointmentStatus.CANCELLED) {
            throw new ResourceNotFoundException("Appointment is already cancelled.");
        }

        appt.setAppointmentStatus(Appointment.AppointmentStatus.CANCELLED);
        appt.setRemark("Cancelled via AI assistant");
        return appointmentRepository.save(appt);
    }
}
