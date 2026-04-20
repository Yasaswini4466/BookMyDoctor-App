package com.mybookmydoctor.service;

import com.mybookmydoctor.entity.Admin;

public interface IAdminService {
    Admin addAdmin(Admin admin);
    Admin updateAdmin(Admin admin);
    Admin removeAdmin(Admin admin);
    Admin viewAdmin(Admin admin);
}
