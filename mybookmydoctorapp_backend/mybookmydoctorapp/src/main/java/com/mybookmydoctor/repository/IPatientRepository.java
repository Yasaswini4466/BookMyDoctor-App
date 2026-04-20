package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Patient;
import java.time.LocalDate;
import java.util.List;

public interface IPatientRepository {
    Patient addPatient(Patient bean);
    Patient updatePatientDetails(Patient bean);
    Patient removePatientDetails(Patient bean);
    Patient getPatient(Patient bean);
    List<Patient> getAllPatient();
    List<Patient> getPatientListByDoctor(Doctor doctor);
    List<Patient> getPatientListByDate(LocalDate appdate);
}
