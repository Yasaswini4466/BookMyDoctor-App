package com.mybookmydoctor;

import com.mybookmydoctor.entity.*;
import com.mybookmydoctor.entity.Appointment.AppointmentStatus;
import com.mybookmydoctor.exception.AppointmentException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.IAppointmentRepository;
import com.mybookmydoctor.service.impl.AppointmentServiceImpl;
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
@DisplayName("AppointmentService Tests")
class AppointmentServiceTest {

    @Mock private IAppointmentRepository appointmentRepository;

    @InjectMocks
    private AppointmentServiceImpl appointmentService;

    private Patient     samplePatient;
    private Doctor      sampleDoctor;
    private Appointment sampleAppointment;

    @BeforeEach
    void setUp() {
        samplePatient = Patient.builder()
                .patientId(1).patientName("John Doe").email("john@example.com").build();
        sampleDoctor = Doctor.builder()
                .doctorId(1).doctorName("Dr. Smith").speciality("Cardiology").build();
        sampleAppointment = Appointment.builder()
                .appointmentId(1).patient(samplePatient).doctor(sampleDoctor)
                .appointmentDate(LocalDate.now().plusDays(2))
                .appointmentStatus(AppointmentStatus.PENDING).build();
    }

    @Test
    @DisplayName("✅ addAppointment — should book appointment when all conditions met")
    void addAppointment_ShouldBook_WhenValid() {
        when(appointmentRepository.addAppointment(any())).thenReturn(sampleAppointment);

        Appointment result = appointmentService.addAppointment(sampleAppointment);

        assertThat(result).isNotNull();
        assertThat(result.getAppointmentStatus()).isEqualTo(AppointmentStatus.PENDING);
        verify(appointmentRepository).addAppointment(any());
    }

    @Test
    @DisplayName("❌ addAppointment — should throw when date is in the past")
    void addAppointment_ShouldThrow_WhenDateIsInPast() {
        when(appointmentRepository.addAppointment(any()))
                .thenThrow(new AppointmentException("Appointment date cannot be in the past."));

        assertThatThrownBy(() -> appointmentService.addAppointment(sampleAppointment))
                .isInstanceOf(AppointmentException.class)
                .hasMessageContaining("past");
    }

    @Test
    @DisplayName("❌ addAppointment — should throw when doctor not available on date")
    void addAppointment_ShouldThrow_WhenDoctorNotAvailable() {
        when(appointmentRepository.addAppointment(any()))
                .thenThrow(new AppointmentException("Doctor Dr. Smith is not available on"));

        assertThatThrownBy(() -> appointmentService.addAppointment(sampleAppointment))
                .isInstanceOf(AppointmentException.class)
                .hasMessageContaining("not available");
    }

    @Test
    @DisplayName("❌ addAppointment — should throw when patient already has booking on same date")
    void addAppointment_ShouldThrow_WhenDuplicateBooking() {
        when(appointmentRepository.addAppointment(any()))
                .thenThrow(new AppointmentException("You already have an appointment with this doctor on"));

        assertThatThrownBy(() -> appointmentService.addAppointment(sampleAppointment))
                .isInstanceOf(AppointmentException.class)
                .hasMessageContaining("already have an appointment");
    }

    @Test
    @DisplayName("❌ addAppointment — should throw when patient not found")
    void addAppointment_ShouldThrow_WhenPatientNotFound() {
        when(appointmentRepository.addAppointment(any()))
                .thenThrow(new ResourceNotFoundException("Patient", "patientId", 1));

        assertThatThrownBy(() -> appointmentService.addAppointment(sampleAppointment))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Patient");
    }

    @Test
    @DisplayName("✅ updateStatus — should approve appointment")
    void updateStatus_ShouldApprove_WhenPending() {
        when(appointmentRepository.getAppointment(1)).thenReturn(sampleAppointment);
        when(appointmentRepository.updateAppointment(any())).thenAnswer(inv -> {
            Appointment a = inv.getArgument(0);
            a.setAppointmentStatus(AppointmentStatus.APPROVED);
            return a;
        });

        Appointment result = appointmentService
                .updateAppointmentStatus(1, AppointmentStatus.APPROVED, "Confirmed");

        assertThat(result.getAppointmentStatus()).isEqualTo(AppointmentStatus.APPROVED);
    }

    @Test
    @DisplayName("❌ updateStatus — should throw when appointment is COMPLETED")
    void updateStatus_ShouldThrow_WhenAlreadyCompleted() {
        sampleAppointment.setAppointmentStatus(AppointmentStatus.COMPLETED);
        when(appointmentRepository.getAppointment(1)).thenReturn(sampleAppointment);

        assertThatThrownBy(() -> appointmentService
                .updateAppointmentStatus(1, AppointmentStatus.CANCELLED, ""))
                .isInstanceOf(AppointmentException.class)
                .hasMessageContaining("completed");
    }

    @Test
    @DisplayName("✅ getAppointment — should return appointment by ID")
    void getAppointment_ShouldReturn_WhenFound() {
        when(appointmentRepository.getAppointment(1)).thenReturn(sampleAppointment);

        Appointment result = appointmentService.getAppointment(1);

        assertThat(result.getAppointmentId()).isEqualTo(1);
    }

    @Test
    @DisplayName("❌ getAppointment — should throw when not found")
    void getAppointment_ShouldThrow_WhenNotFound() {
        when(appointmentRepository.getAppointment(999))
                .thenThrow(new ResourceNotFoundException("Appointment", "appointmentId", 999));

        assertThatThrownBy(() -> appointmentService.getAppointment(999))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("✅ deleteAppointment — should delete PENDING appointment")
    void deleteAppointment_ShouldDelete_WhenPending() {
        when(appointmentRepository.deleteAppointment(1)).thenReturn(sampleAppointment);

        Appointment result = appointmentService.deleteAppointment(1);

        assertThat(result).isNotNull();
        verify(appointmentRepository).deleteAppointment(1);
    }

    @Test
    @DisplayName("❌ deleteAppointment — should throw when appointment is COMPLETED")
    void deleteAppointment_ShouldThrow_WhenCompleted() {
        when(appointmentRepository.deleteAppointment(1))
                .thenThrow(new AppointmentException("Completed appointments cannot be deleted."));

        assertThatThrownBy(() -> appointmentService.deleteAppointment(1))
                .isInstanceOf(AppointmentException.class)
                .hasMessageContaining("Completed");
    }

    @Test
    @DisplayName("✅ getAppointments by Doctor — should return list")
    void getAppointmentsByDoctor_ShouldReturnList() {
        when(appointmentRepository.getAppointments(any(Doctor.class)))
                .thenReturn(List.of(sampleAppointment));

        List<Appointment> result = appointmentService.getAppointments(sampleDoctor);

        assertThat(result).hasSize(1);
    }

    @Test
    @DisplayName("✅ getAppointments by Date — should return list")
    void getAppointmentsByDate_ShouldReturnList() {
        LocalDate date = LocalDate.now().plusDays(2);
        when(appointmentRepository.getAppointments(any(LocalDate.class)))
                .thenReturn(List.of(sampleAppointment));

        List<Appointment> result = appointmentService.getAppointments(date);

        assertThat(result).hasSize(1);
    }
}
