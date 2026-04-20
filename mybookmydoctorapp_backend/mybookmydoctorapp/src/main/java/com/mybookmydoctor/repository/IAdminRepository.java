package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.Admin;

public interface IAdminRepository {
    Admin addAdmin(Admin admin);
    Admin updateAdmin(Admin admin);
    Admin removeAdmin(Admin admin);
    Admin viewAdmin(Admin admin);
}
