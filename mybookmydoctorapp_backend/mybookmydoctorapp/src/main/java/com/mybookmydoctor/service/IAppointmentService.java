package com.mybookmydoctor.service;

import com.mybookmydoctor.entity.Appointment;
import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import java.time.LocalDate;
import java.util.List;

public interface IAppointmentService {
    List<Appointment> getAllAppointments();
    Appointment getAppointment(int appointmentId);
    Appointment addAppointment(Appointment app);
    Appointment deleteAppointment(int appointmentId);
    Appointment updateAppointment(Appointment app);
    List<Appointment> getAppointments(Doctor doc);
    List<Appointment> getAppointments(Patient patient);
    List<Appointment> getAppointments(LocalDate date);
    Appointment updateAppointmentStatus(int appointmentId,
                                        Appointment.AppointmentStatus status,
                                        String remark);
}
