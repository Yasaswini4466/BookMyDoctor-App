package com.mybookmydoctor;

import com.mybookmydoctor.entity.Admin;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.IAdminRepository;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.service.impl.AdminServiceImpl;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AdminService Tests")
class AdminServiceTest {

    @Mock private IAdminRepository adminRepository;
    @Mock private IUserRepository  userRepository;
    @Mock private PasswordEncoder  passwordEncoder;

    @InjectMocks
    private AdminServiceImpl adminService;

    private Admin sampleAdmin;
    private User  sampleUser;

    @BeforeEach
    void setUp() {
        sampleAdmin = Admin.builder()
                .adminId(1).adminName("Super Admin")
                .contactNumber("9000000001").email("admin@hospital.com")
                .password("admin@123").build();
        sampleUser = User.builder()
                .userId(10).userName("admin@hospital.com")
                .password("encoded_admin@123").role(User.Role.ROLE_ADMIN).build();
    }

    @Test
    @DisplayName("✅ addAdmin — should save admin and create User account when no duplicate exists")
    void addAdmin_ShouldSave_WhenNoDuplicate() {
        when(passwordEncoder.encode(anyString())).thenReturn("encoded_admin@123");
        when(userRepository.addUser(any(User.class))).thenReturn(sampleUser);
        when(adminRepository.addAdmin(any(Admin.class))).thenReturn(sampleAdmin);

        Admin result = adminService.addAdmin(sampleAdmin);

        assertThat(result).isNotNull();
        assertThat(result.getAdminName()).isEqualTo("Super Admin");
        assertThat(result.getEmail()).isEqualTo("admin@hospital.com");
        verify(userRepository).addUser(any(User.class));
        verify(adminRepository).addAdmin(any(Admin.class));
        verify(passwordEncoder, atLeastOnce()).encode(anyString());
    }

    @Test
    @DisplayName("❌ addAdmin — should throw DuplicateResourceException when email already exists")
    void addAdmin_ShouldThrow_WhenEmailDuplicate() {
        when(passwordEncoder.encode(anyString())).thenReturn("encoded");
        when(userRepository.addUser(any())).thenReturn(sampleUser);
        when(adminRepository.addAdmin(any())).thenThrow(
                new DuplicateResourceException("Admin", "email", sampleAdmin.getEmail()));

        assertThatThrownBy(() -> adminService.addAdmin(sampleAdmin))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("Admin")
                .hasMessageContaining("email");
    }

    @Test
    @DisplayName("❌ addAdmin — should throw DuplicateResourceException when contact number already exists")
    void addAdmin_ShouldThrow_WhenContactNumberDuplicate() {
        when(passwordEncoder.encode(anyString())).thenReturn("encoded");
        when(userRepository.addUser(any())).thenReturn(sampleUser);
        when(adminRepository.addAdmin(any())).thenThrow(
                new DuplicateResourceException("Admin", "contactNumber", sampleAdmin.getContactNumber()));

        assertThatThrownBy(() -> adminService.addAdmin(sampleAdmin))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("Admin")
                .hasMessageContaining("contactNumber");
    }

    @Test
    @DisplayName("✅ updateAdmin — should update admin name and contact number")
    void updateAdmin_ShouldUpdate_WhenAdminExists() {
        Admin updateRequest = Admin.builder()
                .adminId(1).adminName("Updated Admin")
                .contactNumber("9000000002").password("").build();
        when(adminRepository.updateAdmin(any(Admin.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        Admin result = adminService.updateAdmin(updateRequest);

        assertThat(result.getAdminName()).isEqualTo("Updated Admin");
        assertThat(result.getContactNumber()).isEqualTo("9000000002");
        verify(adminRepository).updateAdmin(any(Admin.class));
    }

    @Test
    @DisplayName("✅ updateAdmin — should re-encode password when a new password is provided")
    void updateAdmin_ShouldEncodePassword_WhenNewPasswordProvided() {
        Admin updateRequest = Admin.builder()
                .adminId(1).adminName("Super Admin")
                .contactNumber("9000000001").password("newStrongPass").build();
        when(passwordEncoder.encode("newStrongPass")).thenReturn("encoded_newStrongPass");
        when(adminRepository.updateAdmin(any(Admin.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        Admin result = adminService.updateAdmin(updateRequest);

        verify(passwordEncoder).encode("newStrongPass");
        assertThat(result.getPassword()).isEqualTo("encoded_newStrongPass");
    }

    @Test
    @DisplayName("❌ updateAdmin — should throw ResourceNotFoundException when admin not found")
    void updateAdmin_ShouldThrow_WhenAdminNotFound() {
        Admin ghost = Admin.builder().adminId(99).password("").build();
        when(adminRepository.updateAdmin(any())).thenThrow(
                new ResourceNotFoundException("Admin", "adminId", 99));

        assertThatThrownBy(() -> adminService.updateAdmin(ghost))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Admin");
    }

    @Test
    @DisplayName("✅ removeAdmin — should delete and return admin when found")
    void removeAdmin_ShouldDelete_WhenAdminExists() {
        when(adminRepository.removeAdmin(any())).thenReturn(sampleAdmin);

        Admin result = adminService.removeAdmin(sampleAdmin);

        assertThat(result).isNotNull();
        assertThat(result.getAdminId()).isEqualTo(1);
        verify(adminRepository).removeAdmin(any());
    }

    @Test
    @DisplayName("❌ removeAdmin — should throw ResourceNotFoundException when admin not found")
    void removeAdmin_ShouldThrow_WhenAdminNotFound() {
        Admin ghost = Admin.builder().adminId(99).build();
        when(adminRepository.removeAdmin(any())).thenThrow(
                new ResourceNotFoundException("Admin", "adminId", 99));

        assertThatThrownBy(() -> adminService.removeAdmin(ghost))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Admin");
    }

    @Test
    @DisplayName("✅ viewAdmin — should return admin by ID when found")
    void viewAdmin_ShouldReturn_WhenAdminExists() {
        when(adminRepository.viewAdmin(any())).thenReturn(sampleAdmin);

        Admin result = adminService.viewAdmin(sampleAdmin);

        assertThat(result).isNotNull();
        assertThat(result.getAdminId()).isEqualTo(1);
        assertThat(result.getAdminName()).isEqualTo("Super Admin");
        assertThat(result.getEmail()).isEqualTo("admin@hospital.com");
    }

    @Test
    @DisplayName("❌ viewAdmin — should throw ResourceNotFoundException when admin not found")
    void viewAdmin_ShouldThrow_WhenAdminNotFound() {
        Admin ghost = Admin.builder().adminId(999).build();
        when(adminRepository.viewAdmin(any())).thenThrow(
                new ResourceNotFoundException("Admin", "adminId", 999));

        assertThatThrownBy(() -> adminService.viewAdmin(ghost))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Admin");
    }
}
