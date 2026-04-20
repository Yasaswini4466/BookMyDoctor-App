package com.mybookmydoctor.repository.impl;

import com.mybookmydoctor.entity.Admin;
import com.mybookmydoctor.exception.DuplicateResourceException;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.AdminRepository;
import com.mybookmydoctor.repository.IAdminRepository;
import org.springframework.stereotype.Repository;

@Repository
public class AdminDaoImpl implements IAdminRepository {

    private final AdminRepository adminRepository;

    public AdminDaoImpl(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    @Override
    public Admin addAdmin(Admin admin) {
        if (adminRepository.existsByEmail(admin.getEmail())) {
            throw new DuplicateResourceException("Admin", "email", admin.getEmail());
        }
        if (adminRepository.existsByContactNumber(admin.getContactNumber())) {
            throw new DuplicateResourceException("Admin", "contactNumber", admin.getContactNumber());
        }
        return adminRepository.save(admin);
    }

    @Override
    public Admin updateAdmin(Admin admin) {
        Admin existing = adminRepository.findById(admin.getAdminId())
                .orElseThrow(() -> new ResourceNotFoundException("Admin", "adminId", admin.getAdminId()));
        existing.setAdminName(admin.getAdminName());
        existing.setContactNumber(admin.getContactNumber());
        if (admin.getPassword() != null && !admin.getPassword().isBlank()) {
            existing.setPassword(admin.getPassword());
        }
        return adminRepository.save(existing);
    }

    @Override
    public Admin removeAdmin(Admin admin) {
        Admin existing = adminRepository.findById(admin.getAdminId())
                .orElseThrow(() -> new ResourceNotFoundException("Admin", "adminId", admin.getAdminId()));
        adminRepository.delete(existing);
        return existing;
    }

    @Override
    public Admin viewAdmin(Admin admin) {
        return adminRepository.findById(admin.getAdminId())
                .orElseThrow(() -> new ResourceNotFoundException("Admin", "adminId", admin.getAdminId()));
    }
}
