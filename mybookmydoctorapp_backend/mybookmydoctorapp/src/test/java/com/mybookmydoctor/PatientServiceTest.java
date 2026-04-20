package com.mybookmydoctor;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.IPatientRepository;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.service.impl.PatientServiceImpl;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("PatientService Tests")
class PatientServiceTest {

    @Mock private IPatientRepository patientRepository;
    @Mock private IUserRepository    userRepository;
    @Mock private PasswordEncoder    passwordEncoder;

    @InjectMocks
    private PatientServiceImpl patientService;

    private Patient samplePatient;

    @BeforeEach
    void setUp() {
        samplePatient = Patient.builder()
                .patientId(1).patientName("John Doe").email("john@example.com")
                .mobileNo("9876543210").password("password123")
                .bloodGroup("O+").gender("Male").age(30).address("123 Main St").build();
    }

    @Test
    @DisplayName("✅ addPatient — should register new patient successfully")
    void addPatient_ShouldSaveAndReturn_WhenValidInput() {
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(userRepository.addUser(any(User.class))).thenReturn(new User());
        when(patientRepository.addPatient(any(Patient.class))).thenReturn(samplePatient);

        Patient result = patientService.addPatient(samplePatient);

        assertThat(result).isNotNull();
        assertThat(result.getPatientName()).isEqualTo("John Doe");
        verify(patientRepository).addPatient(any(Patient.class));
    }

    @Test
    @DisplayName("❌ addPatient — should throw DuplicateResourceException if email exists")
    void addPatient_ShouldThrow_WhenEmailAlreadyExists() {
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(userRepository.addUser(any())).thenReturn(new User());
        when(patientRepository.addPatient(any())).thenThrow(
                new DuplicateResourceException("Patient", "email", samplePatient.getEmail()));

        assertThatThrownBy(() -> patientService.addPatient(samplePatient))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("email");
        verify(patientRepository).addPatient(any());
    }

    @Test
    @DisplayName("❌ addPatient — should throw DuplicateResourceException if mobile exists")
    void addPatient_ShouldThrow_WhenMobileNoAlreadyExists() {
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(userRepository.addUser(any())).thenReturn(new User());
        when(patientRepository.addPatient(any())).thenThrow(
                new DuplicateResourceException("Patient", "mobileNo", samplePatient.getMobileNo()));

        assertThatThrownBy(() -> patientService.addPatient(samplePatient))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("mobileNo");
    }

    @Test
    @DisplayName("✅ getPatient — should return patient when found")
    void getPatient_ShouldReturnPatient_WhenExists() {
        when(patientRepository.getPatient(any(Patient.class))).thenReturn(samplePatient);

        Patient bean = new Patient();
        bean.setPatientId(1);
        Patient result = patientService.getPatient(bean);

        assertThat(result).isNotNull();
        assertThat(result.getPatientId()).isEqualTo(1);
    }

    @Test
    @DisplayName("❌ getPatient — should throw ResourceNotFoundException when not found")
    void getPatient_ShouldThrow_WhenNotFound() {
        when(patientRepository.getPatient(any(Patient.class))).thenThrow(
                new ResourceNotFoundException("Patient", "patientId", 99));

        Patient bean = new Patient();
        bean.setPatientId(99);

        assertThatThrownBy(() -> patientService.getPatient(bean))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Patient");
    }

    @Test
    @DisplayName("✅ getAllPatient — should return list of all patients")
    void getAllPatient_ShouldReturnList() {
        when(patientRepository.getAllPatient()).thenReturn(List.of(samplePatient));

        List<Patient> result = patientService.getAllPatient();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getPatientName()).isEqualTo("John Doe");
    }

    @Test
    @DisplayName("✅ getAllPatient — should return empty list when no patients")
    void getAllPatient_ShouldReturnEmptyList_WhenNoPatientsExist() {
        when(patientRepository.getAllPatient()).thenReturn(List.of());

        List<Patient> result = patientService.getAllPatient();

        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("✅ updatePatientDetails — should update and return updated patient")
    void updatePatientDetails_ShouldUpdate_WhenPatientExists() {
        samplePatient.setPatientName("Jane Doe");
        when(patientRepository.updatePatientDetails(any(Patient.class))).thenReturn(samplePatient);

        Patient result = patientService.updatePatientDetails(samplePatient);

        assertThat(result.getPatientName()).isEqualTo("Jane Doe");
        verify(patientRepository).updatePatientDetails(any(Patient.class));
    }

    @Test
    @DisplayName("❌ updatePatientDetails — should throw when patient not found")
    void updatePatientDetails_ShouldThrow_WhenNotFound() {
        when(patientRepository.updatePatientDetails(any())).thenThrow(
                new ResourceNotFoundException("Patient", "patientId", 1));

        assertThatThrownBy(() -> patientService.updatePatientDetails(samplePatient))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("✅ removePatientDetails — should delete and return removed patient")
    void removePatientDetails_ShouldDelete_WhenPatientExists() {
        when(patientRepository.removePatientDetails(any(Patient.class))).thenReturn(samplePatient);

        Patient result = patientService.removePatientDetails(samplePatient);

        assertThat(result.getPatientId()).isEqualTo(1);
        verify(patientRepository).removePatientDetails(samplePatient);
    }

    @Test
    @DisplayName("✅ getPatientListByDoctor — should return patients for a doctor")
    void getPatientListByDoctor_ShouldReturnList() {
        Doctor doctor = new Doctor();
        doctor.setDoctorId(1);
        when(patientRepository.getPatientListByDoctor(any(Doctor.class)))
                .thenReturn(List.of(samplePatient));

        List<Patient> result = patientService.getPatientListByDoctor(doctor);

        assertThat(result).hasSize(1);
    }

    @Test
    @DisplayName("❌ getPatientListByDoctor — should throw when doctor not found")
    void getPatientListByDoctor_ShouldThrow_WhenDoctorNotFound() {
        Doctor doctor = new Doctor();
        doctor.setDoctorId(99);
        when(patientRepository.getPatientListByDoctor(any(Doctor.class))).thenThrow(
                new ResourceNotFoundException("Doctor", "doctorId", 99));

        assertThatThrownBy(() -> patientService.getPatientListByDoctor(doctor))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Doctor");
    }

    @Test
    @DisplayName("✅ getPatientListByDate — should return patients for given date")
    void getPatientListByDate_ShouldReturnList() {
        LocalDate date = LocalDate.of(2024, 6, 15);
        when(patientRepository.getPatientListByDate(date)).thenReturn(List.of(samplePatient));

        List<Patient> result = patientService.getPatientListByDate(date);

        assertThat(result).hasSize(1);
    }
}
