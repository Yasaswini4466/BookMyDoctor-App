package com.mybookmydoctor;

import com.mybookmydoctor.dto.LoginRequest;
import com.mybookmydoctor.dto.LoginResponse;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.InvalidCredentialsException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.security.JwtUtil;
import com.mybookmydoctor.service.impl.UserServiceImpl;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserService Tests")
class UserServiceTest {

    @Mock private IUserRepository       userRepository;
    @Mock private PasswordEncoder       passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtUtil               jwtUtil;

    @InjectMocks
    private UserServiceImpl userService;

    private User         sampleUser;
    private LoginRequest loginRequest;
    private UserDetails  mockUserDetails;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .userId(1).userName("patient@example.com")
                .password("encoded_pass123").role(User.Role.ROLE_PATIENT).build();
        loginRequest = new LoginRequest("patient@example.com", "pass123");
        mockUserDetails = org.springframework.security.core.userdetails.User.builder()
                .username("patient@example.com").password("encoded_pass123")
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_PATIENT"))).build();
    }

    @Test
    @DisplayName("✅ login — should return JWT token and role on valid credentials")
    void login_ShouldReturnToken_WhenCredentialsValid() {
        Authentication mockAuth = mock(Authentication.class);
        when(mockAuth.getPrincipal()).thenReturn(mockUserDetails);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(mockAuth);
        when(jwtUtil.generateToken(mockUserDetails)).thenReturn("mock.jwt.token");
        when(userRepository.validateUser(any(User.class))).thenReturn(sampleUser);

        LoginResponse response = userService.login(loginRequest);

        assertThat(response).isNotNull();
        assertThat(response.getToken()).isEqualTo("mock.jwt.token");
        assertThat(response.getTokenType()).isEqualTo("Bearer");
        assertThat(response.getUserName()).isEqualTo("patient@example.com");
        assertThat(response.getRole()).isEqualTo("ROLE_PATIENT");
        assertThat(response.getUserId()).isEqualTo(1);
        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
        verify(jwtUtil).generateToken(mockUserDetails);
    }

    @Test
    @DisplayName("❌ login — should throw InvalidCredentialsException on wrong password")
    void login_ShouldThrow_WhenPasswordWrong() {
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThatThrownBy(() -> userService.login(loginRequest))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessageContaining("Invalid username or password");
        verify(jwtUtil, never()).generateToken(any());
    }

    @Test
    @DisplayName("❌ login — should throw ResourceNotFoundException when username does not exist")
    void login_ShouldThrow_WhenUsernameNotFound() {
        Authentication mockAuth = mock(Authentication.class);
        when(mockAuth.getPrincipal()).thenReturn(mockUserDetails);
        when(authenticationManager.authenticate(any())).thenReturn(mockAuth);
        when(jwtUtil.generateToken(any())).thenReturn("mock.jwt.token");
        when(userRepository.validateUser(any(User.class))).thenThrow(
                new ResourceNotFoundException("User", "userName", "patient@example.com"));

        assertThatThrownBy(() -> userService.login(loginRequest))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("User");
    }

    @Test
    @DisplayName("✅ validateUser — should return User when credentials match")
    void validateUser_ShouldReturnUser_WhenCredentialsMatch() {
        when(userRepository.validateUser(any(User.class))).thenReturn(sampleUser);
        when(passwordEncoder.matches("pass123", "encoded_pass123")).thenReturn(true);

        User result = userService.validateUser(loginRequest);

        assertThat(result).isNotNull();
        assertThat(result.getUserName()).isEqualTo("patient@example.com");
        assertThat(result.getRole()).isEqualTo(User.Role.ROLE_PATIENT);
    }

    @Test
    @DisplayName("❌ validateUser — should throw when username does not exist")
    void validateUser_ShouldThrow_WhenUserNotFound() {
        when(userRepository.validateUser(any(User.class))).thenThrow(
                new InvalidCredentialsException("Invalid credentials."));

        assertThatThrownBy(() -> userService.validateUser(loginRequest))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessageContaining("Invalid credentials");
    }

    @Test
    @DisplayName("❌ validateUser — should throw when password does not match")
    void validateUser_ShouldThrow_WhenPasswordMismatch() {
        when(userRepository.validateUser(any(User.class))).thenReturn(sampleUser);
        when(passwordEncoder.matches("pass123", "encoded_pass123")).thenReturn(false);

        assertThatThrownBy(() -> userService.validateUser(loginRequest))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessageContaining("Invalid credentials");
    }

    @Test
    @DisplayName("✅ addUser — should encode password and save user")
    void addUser_ShouldEncodeAndSave() {
        User rawUser = User.builder().userName("doctor@example.com")
                .password("rawPass").role(User.Role.ROLE_DOCTOR).build();
        when(passwordEncoder.encode("rawPass")).thenReturn("encoded_rawPass");
        when(userRepository.addUser(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setUserId(5);
            return u;
        });

        User result = userService.addUser(rawUser);

        assertThat(result.getPassword()).isEqualTo("encoded_rawPass");
        verify(passwordEncoder).encode("rawPass");
        verify(userRepository).addUser(rawUser);
    }

    @Test
    @DisplayName("✅ removeUser — should delete and return user when found")
    void removeUser_ShouldDelete_WhenUserExists() {
        when(userRepository.removeUser(any(User.class))).thenReturn(sampleUser);

        User result = userService.removeUser(sampleUser);

        assertThat(result.getUserId()).isEqualTo(1);
        verify(userRepository).removeUser(sampleUser);
    }

    @Test
    @DisplayName("❌ removeUser — should throw ResourceNotFoundException when user not found")
    void removeUser_ShouldThrow_WhenUserNotFound() {
        User ghost = User.builder().userId(99).build();
        when(userRepository.removeUser(any())).thenThrow(
                new ResourceNotFoundException("User", "userId", 99));

        assertThatThrownBy(() -> userService.removeUser(ghost))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("User");
        verify(userRepository).removeUser(any());
    }

    @Test
    @DisplayName("✅ updateUser — should update userName and encode new password when provided")
    void updateUser_ShouldUpdate_WhenUserExists() {
        User updateRequest = User.builder().userId(1)
                .userName("updated@example.com").password("newPass456")
                .role(User.Role.ROLE_PATIENT).build();
        when(passwordEncoder.encode("newPass456")).thenReturn("encoded_newPass456");
        when(userRepository.updateUser(any(User.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        User result = userService.updateUser(updateRequest);

        assertThat(result.getUserName()).isEqualTo("updated@example.com");
        assertThat(result.getPassword()).isEqualTo("encoded_newPass456");
        verify(passwordEncoder).encode("newPass456");
    }

    @Test
    @DisplayName("✅ updateUser — should NOT re-encode when password field is blank")
    void updateUser_ShouldNotEncodePassword_WhenPasswordBlank() {
        User updateRequest = User.builder().userId(1)
                .userName("updated@example.com").password("")
                .role(User.Role.ROLE_PATIENT).build();
        when(userRepository.updateUser(any(User.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        userService.updateUser(updateRequest);

        verify(passwordEncoder, never()).encode(anyString());
    }

    @Test
    @DisplayName("❌ updateUser — should throw ResourceNotFoundException when user not found")
    void updateUser_ShouldThrow_WhenUserNotFound() {
        User ghost = User.builder().userId(999).password("").build();
        when(userRepository.updateUser(any())).thenThrow(
                new ResourceNotFoundException("User", "userId", 999));

        assertThatThrownBy(() -> userService.updateUser(ghost))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("User");
    }
}
