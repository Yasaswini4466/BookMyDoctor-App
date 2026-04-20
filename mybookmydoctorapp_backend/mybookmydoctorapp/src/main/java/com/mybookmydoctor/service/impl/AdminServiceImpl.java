package com.mybookmydoctor.service.impl;

import com.mybookmydoctor.entity.Admin;
import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.repository.IAdminRepository;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.service.IAdminService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminServiceImpl implements IAdminService {

    private static final Logger log = LoggerFactory.getLogger(AdminServiceImpl.class);

    private final IAdminRepository adminRepository;
    private final IUserRepository  userRepository;
    private final PasswordEncoder  passwordEncoder;

    public AdminServiceImpl(IAdminRepository adminRepository,
                            IUserRepository userRepository,
                            PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.userRepository  = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public Admin addAdmin(Admin admin) {
        if (userRepository.existsByUserName(admin.getEmail())) {
            throw new DuplicateResourceException("User", "userName", admin.getEmail());
        }
        User user = User.builder()
                .userName(admin.getEmail())
                .password(passwordEncoder.encode(admin.getPassword()))
                .role(User.Role.ROLE_ADMIN)
                .build();
        User savedUser = userRepository.addUser(user);
        admin.setPassword(passwordEncoder.encode(admin.getPassword()));
        admin.setUser(savedUser);
        Admin saved = adminRepository.addAdmin(admin);
        log.info("Admin added: {}", saved.getAdminName());
        return saved;
    }

    @Override
    @Transactional
    public Admin updateAdmin(Admin admin) {
        if (admin.getPassword() != null && !admin.getPassword().isBlank()) {
            admin.setPassword(passwordEncoder.encode(admin.getPassword()));
        }
        return adminRepository.updateAdmin(admin);
    }

    @Override
    @Transactional
    public Admin removeAdmin(Admin admin) {
        Admin removed = adminRepository.removeAdmin(admin);
        log.info("Admin removed: {}", removed.getAdminName());
        return removed;
    }

    @Override
    @Transactional(readOnly = true)
    public Admin viewAdmin(Admin admin) {
        return adminRepository.viewAdmin(admin);
    }
}
