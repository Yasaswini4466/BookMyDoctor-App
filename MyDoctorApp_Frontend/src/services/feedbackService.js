import api from './api';

const feedbackService = {
  async submitFeedback(data) {
    const response = await api.post('/feedbacks/add', data);
    return response.data;
  },

  async getFeedbackById(id) {
    const response = await api.get(`/feedbacks/${encodeURIComponent(id)}`);
    return response.data;
  },

  async getDoctorFeedback(doctorId) {
    const response = await api.get(`/feedbacks/doctor/${encodeURIComponent(doctorId)}`);
    return response.data;
  },

  async getAllFeedbacks() {
    const response = await api.get('/feedbacks/all');
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },

  /**
   * Returns { completedVisits, feedbacksGiven, remainingSlots }
   * for the logged-in patient + a specific doctor.
   */
  async getFeedbackSlots(patientId, doctorId) {
    const response = await api.get(
      `/feedbacks/slots/${encodeURIComponent(patientId)}/${encodeURIComponent(doctorId)}`
    );
    return response.data?.data || response.data;
  },
};

export default feedbackService;
