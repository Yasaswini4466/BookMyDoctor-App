package com.mybookmydoctor.service.impl;

import com.mybookmydoctor.entity.Doctor;
import com.mybookmydoctor.entity.Feedback;
import com.mybookmydoctor.repository.IFeedbackRepository;
import com.mybookmydoctor.service.IFeedbackService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FeedbackServiceImpl implements IFeedbackService {

    private static final Logger log = LoggerFactory.getLogger(FeedbackServiceImpl.class);

    private final IFeedbackRepository feedbackRepository;

    public FeedbackServiceImpl(IFeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    @Override
    @Transactional
    public Feedback addFeedback(Feedback fbd) {
        Feedback saved = feedbackRepository.addFeedback(fbd);
        log.info("Feedback added by {} for Dr. {} | Rating: {}",
                saved.getPatient().getPatientName(),
                saved.getDoctor().getDoctorName(),
                saved.getRating());
        return saved;
    }

    @Override
    @Transactional(readOnly = true)
    public Feedback getFeedback(Feedback fbd) {
        return feedbackRepository.getFeedback(fbd);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Feedback> getAllFeedbacks(Doctor doc) {
        return feedbackRepository.getAllFeedbacks(doc);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Feedback> getAllFeedbacks() {
        return feedbackRepository.getAllFeedbacks();
    }

    @Override
    @Transactional(readOnly = true)
    public int[] getFeedbackSlots(int patientId, int doctorId) {
        return feedbackRepository.getFeedbackSlots(patientId, doctorId);
    }
}
