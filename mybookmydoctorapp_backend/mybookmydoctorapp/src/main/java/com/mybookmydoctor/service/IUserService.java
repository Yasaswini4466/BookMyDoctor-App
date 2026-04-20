package com.mybookmydoctor.service;

import com.mybookmydoctor.dto.LoginRequest;
import com.mybookmydoctor.dto.LoginResponse;
import com.mybookmydoctor.entity.User;

public interface IUserService {
    User validateUser(LoginRequest loginRequest);
    User addUser(User user);
    User removeUser(User user);
    User updateUser(User user);
    LoginResponse login(LoginRequest loginRequest);
}
