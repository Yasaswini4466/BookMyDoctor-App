package com.mybookmydoctor;

import com.mybookmydoctor.entity.AvailabilityDates;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.IDoctorRepository;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.service.impl.DoctorServiceImpl;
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
@DisplayName("DoctorService Tests")
class DoctorServiceTest {

    @Mock private IDoctorRepository doctorRepository;
    @Mock private IUserRepository   userRepository;
    @Mock private PasswordEncoder   passwordEncoder;

    @InjectMocks
    private DoctorServiceImpl doctorService;

    private Doctor sampleDoctor;

    @BeforeEach
    void setUp() {
        sampleDoctor = Doctor.builder()
                .doctorId(1).doctorName("Dr. Smith").speciality("Cardiology")
                .location("Mumbai").hospitalName("City Hospital")
                .mobileNo("9123456780").email("dr.smith@example.com")
                .password("pass1234").chargedPerVisit(500.0).build();
    }

    @Test
    @DisplayName("✅ addDoctor — should add doctor and create user account")
    void addDoctor_ShouldSave_WhenValidInput() {
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPass");
        when(userRepository.addUser(any(User.class))).thenReturn(new User());
        when(doctorRepository.addDoctor(any(Doctor.class))).thenReturn(sampleDoctor);

        Doctor result = doctorService.addDoctor(sampleDoctor);

        assertThat(result).isNotNull();
        assertThat(result.getDoctorName()).isEqualTo("Dr. Smith");
        assertThat(result.getSpeciality()).isEqualTo("Cardiology");
        verify(userRepository).addUser(any(User.class));
        verify(doctorRepository).addDoctor(any(Doctor.class));
    }

    @Test
    @DisplayName("❌ addDoctor — should throw when email already exists")
    void addDoctor_ShouldThrow_WhenEmailExists() {
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPass");
        when(userRepository.addUser(any())).thenReturn(new User());
        when(doctorRepository.addDoctor(any())).thenThrow(
                new DuplicateResourceException("Doctor", "email", sampleDoctor.getEmail()));

        assertThatThrownBy(() -> doctorService.addDoctor(sampleDoctor))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("email");
    }

    @Test
    @DisplayName("❌ addDoctor — should throw when mobile already exists")
    void addDoctor_ShouldThrow_WhenMobileExists() {
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPass");
        when(userRepository.addUser(any())).thenReturn(new User());
        when(doctorRepository.addDoctor(any())).thenThrow(
                new DuplicateResourceException("Doctor", "mobileNo", sampleDoctor.getMobileNo()));

        assertThatThrownBy(() -> doctorService.addDoctor(sampleDoctor))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("mobileNo");
    }

    @Test
    @DisplayName("✅ getDoctorList — should return all doctors")
    void getDoctorList_ShouldReturnAll() {
        when(doctorRepository.getDoctorList()).thenReturn(List.of(sampleDoctor));

        List<Doctor> result = doctorService.getDoctorList();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getDoctorName()).isEqualTo("Dr. Smith");
    }

    @Test
    @DisplayName("✅ getDoctorList by speciality — should return filtered doctors")
    void getDoctorListBySpeciality_ShouldReturnFiltered() {
        when(doctorRepository.getDoctorList("Cardiology")).thenReturn(List.of(sampleDoctor));

        List<Doctor> result = doctorService.getDoctorList("Cardiology");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getSpeciality()).isEqualTo("Cardiology");
    }

    @Test
    @DisplayName("✅ getDoctorList by speciality — should return empty when no match")
    void getDoctorListBySpeciality_ShouldReturnEmpty_WhenNoMatch() {
        when(doctorRepository.getDoctorList("Dermatology")).thenReturn(List.of());

        List<Doctor> result = doctorService.getDoctorList("Dermatology");

        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("✅ getDoctor — should return doctor when found")
    void getDoctor_ShouldReturn_WhenFound() {
        when(doctorRepository.getDoctor(any(Doctor.class))).thenReturn(sampleDoctor);

        Doctor bean = new Doctor();
        bean.setDoctorId(1);
        Doctor result = doctorService.getDoctor(bean);

        assertThat(result.getDoctorName()).isEqualTo("Dr. Smith");
    }

    @Test
    @DisplayName("❌ getDoctor — should throw when not found")
    void getDoctor_ShouldThrow_WhenNotFound() {
        when(doctorRepository.getDoctor(any(Doctor.class))).thenThrow(
                new ResourceNotFoundException("Doctor", "doctorId", 99));

        Doctor bean = new Doctor();
        bean.setDoctorId(99);

        assertThatThrownBy(() -> doctorService.getDoctor(bean))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Doctor");
    }

    @Test
    @DisplayName("✅ removeDoctor — should delete and return")
    void removeDoctor_ShouldDelete_WhenFound() {
        when(doctorRepository.removeDoctor(any(Doctor.class))).thenReturn(sampleDoctor);

        Doctor result = doctorService.removeDoctor(sampleDoctor);

        assertThat(result.getDoctorId()).isEqualTo(1);
        verify(doctorRepository).removeDoctor(sampleDoctor);
    }

    @Test
    @DisplayName("✅ addAvailability — should save availability when dates are valid")
    void addAvailability_ShouldSave_WhenValid() {
        AvailabilityDates avail = AvailabilityDates.builder()
                .doctor(sampleDoctor)
                .fromDate(LocalDate.now().plusDays(1))
                .endDate(LocalDate.now().plusDays(10))
                .build();
        when(doctorRepository.addAvailability(any())).thenReturn(avail);

        AvailabilityDates result = doctorService.addAvailability(avail);

        assertThat(result.getFromDate()).isBeforeOrEqualTo(result.getEndDate());
        verify(doctorRepository).addAvailability(any());
    }

    @Test
    @DisplayName("❌ addAvailability — should throw when fromDate is after endDate")
    void addAvailability_ShouldThrow_WhenInvalidDates() {
        AvailabilityDates avail = AvailabilityDates.builder()
                .doctor(sampleDoctor)
                .fromDate(LocalDate.now().plusDays(10))
                .endDate(LocalDate.now().plusDays(1))
                .build();
        when(doctorRepository.addAvailability(any())).thenThrow(
                new IllegalArgumentException("From date cannot be after end date."));

        assertThatThrownBy(() -> doctorService.addAvailability(avail))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("From date cannot be after end date");
    }
}
