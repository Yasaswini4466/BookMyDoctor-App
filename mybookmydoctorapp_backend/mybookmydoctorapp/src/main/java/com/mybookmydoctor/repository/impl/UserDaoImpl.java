package com.mybookmydoctor.repository.impl;

import com.mybookmydoctor.entity.User;
import com.mybookmydoctor.exception.ResourceNotFoundException;
import com.mybookmydoctor.repository.IUserRepository;
import com.mybookmydoctor.repository.UserRepository;
import org.springframework.stereotype.Repository;

@Repository
public class UserDaoImpl implements IUserRepository {

    private final UserRepository userRepository;

    public UserDaoImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public User validateUser(User user) {
        return userRepository.findByUserName(user.getUserName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User", "userName", user.getUserName()));
    }

    @Override
    public User addUser(User user) {
        return userRepository.save(user);
    }

    @Override
    public User removeUser(User user) {
        User existing = userRepository.findById(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User", "userId", user.getUserId()));
        userRepository.delete(existing);
        return existing;
    }

    @Override
    public User updateUser(User user) {
        User existing = userRepository.findById(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User", "userId", user.getUserId()));
        existing.setUserName(user.getUserName());
        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            existing.setPassword(user.getPassword());
        }
        return userRepository.save(existing);
    }

    @Override
    public boolean existsByUserName(String userName) {
        return userRepository.existsByUserName(userName);
    }
}
