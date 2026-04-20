package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.User;

public interface IUserRepository {
    User validateUser(User user);
    User addUser(User user);
    User removeUser(User user);
    User updateUser(User user);
    boolean existsByUserName(String userName);
}
