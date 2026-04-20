package com.mybookmydoctor;

import com.mybookmydoctor.entity.*;
import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import com.mybookmydoctor.exception.AppointmentException;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.IFeedbackRepository;
import com.mybookmydoctor.service.impl.FeedbackServiceImpl;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("FeedbackService Tests")
class FeedbackServiceTest {

    @Mock private IFeedbackRepository feedbackRepository;

    @InjectMocks
    private FeedbackServiceImpl feedbackService;

    private Patient  samplePatient;
    private Doctor   sampleDoctor;
    private Feedback sampleFeedback;

    @BeforeEach
    void setUp() {
        samplePatient = Patient.builder().patientId(1).patientName("John Doe").build();
        sampleDoctor  = Doctor.builder().doctorId(1).doctorName("Dr. Smith").build();
        sampleFeedback = Feedback.builder()
                .feedbackId(1).rating(5).feedbackComment("Excellent doctor!")
                .patient(samplePatient).doctor(sampleDoctor).build();
    }

    @Test
    @DisplayName("✅ addFeedback — should save when patient had completed appointment")
    void addFeedback_ShouldSave_WhenCompletedAppointmentExists() {
        when(feedbackRepository.addFeedback(any())).thenReturn(sampleFeedback);

        Feedback result = feedbackService.addFeedback(sampleFeedback);

        assertThat(result).isNotNull();
        assertThat(result.getRating()).isEqualTo(5);
        verify(feedbackRepository).addFeedback(any());
    }

    @Test
    @DisplayName("❌ addFeedback — should throw when no completed appointment")
    void addFeedback_ShouldThrow_WhenNoCompletedAppointment() {
        when(feedbackRepository.addFeedback(any())).thenThrow(
                new AppointmentException(
                        "You can only give feedback after a completed appointment with this doctor."));

        assertThatThrownBy(() -> feedbackService.addFeedback(sampleFeedback))
                .isInstanceOf(AppointmentException.class)
                .hasMessageContaining("completed appointment");
    }

    @Test
    @DisplayName("❌ addFeedback — should throw when feedback already exists")
    void addFeedback_ShouldThrow_WhenDuplicateFeedback() {
        when(feedbackRepository.addFeedback(any())).thenThrow(
                new DuplicateResourceException("Feedback", "patient-doctor pair", "John -> Dr. Smith"));

        assertThatThrownBy(() -> feedbackService.addFeedback(sampleFeedback))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    @DisplayName("✅ getFeedback — should return feedback when found")
    void getFeedback_ShouldReturn_WhenFound() {
        when(feedbackRepository.getFeedback(any(Feedback.class))).thenReturn(sampleFeedback);

        Feedback bean = new Feedback();
        bean.setFeedbackId(1);
        Feedback result = feedbackService.getFeedback(bean);

        assertThat(result.getRating()).isEqualTo(5);
    }

    @Test
    @DisplayName("❌ getFeedback — should throw when not found")
    void getFeedback_ShouldThrow_WhenNotFound() {
        when(feedbackRepository.getFeedback(any(Feedback.class))).thenThrow(
                new ResourceNotFoundException("Feedback", "feedbackId", 99));

        Feedback bean = new Feedback();
        bean.setFeedbackId(99);

        assertThatThrownBy(() -> feedbackService.getFeedback(bean))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("✅ getAllFeedbacks — should return all feedbacks for a doctor")
    void getAllFeedbacks_ShouldReturn_WhenDoctorFound() {
        when(feedbackRepository.getAllFeedbacks(any(Doctor.class)))
                .thenReturn(List.of(sampleFeedback));

        List<Feedback> result = feedbackService.getAllFeedbacks(sampleDoctor);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getFeedbackComment()).isEqualTo("Excellent doctor!");
    }

    @Test
    @DisplayName("❌ getAllFeedbacks — should throw when doctor not found")
    void getAllFeedbacks_ShouldThrow_WhenDoctorNotFound() {
        Doctor ghost = new Doctor();
        ghost.setDoctorId(99);
        when(feedbackRepository.getAllFeedbacks(any(Doctor.class))).thenThrow(
                new ResourceNotFoundException("Doctor", "doctorId", 99));

        assertThatThrownBy(() -> feedbackService.getAllFeedbacks(ghost))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Doctor");
    }
}
