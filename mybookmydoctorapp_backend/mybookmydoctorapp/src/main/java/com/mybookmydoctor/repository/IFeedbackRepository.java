package com.mybookmydoctor.repository;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Feedback;
import java.util.List;

public interface IFeedbackRepository {
    Feedback addFeedback(Feedback fbd);
    Feedback getFeedback(Feedback fbd);
    List<Feedback> getAllFeedbacks(Doctor doc);
    List<Feedback> getAllFeedbacks();
    /** Returns [completedVisits, feedbacksGiven] for the given patient-doctor pair. */
    int[] getFeedbackSlots(int patientId, int doctorId);
}
