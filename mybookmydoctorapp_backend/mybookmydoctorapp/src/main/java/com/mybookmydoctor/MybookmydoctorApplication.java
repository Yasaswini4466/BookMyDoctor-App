package com.mybookmydoctor;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MybookmydoctorApplication {

    public static void main(String[] args) {
        SpringApplication.run(MybookmydoctorApplication.class, args);
        System.out.println("===== MyBook MyDoctor Application Started =====");
    }
}
