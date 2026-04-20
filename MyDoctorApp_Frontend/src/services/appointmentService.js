import api from './api';
import authService from './authService';

function normalizeAppointmentStatus(status) {
  const normalized = String(status || '').toUpperCase();
  if (normalized === 'NO_SHOW') return 'MISSED';
  return normalized;
}

function getErrorMessage(error) {
  const data = error?.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) return data.message;
    if (typeof data.error === 'string' && data.error.trim()) return data.error;
  }
  if (typeof error?.message === 'string' && error.message.trim()) return error.message;
  return 'Unknown request error';
}

// Map backend Appointment entity → frontend appointment shape
function mapAppointment(a) {
  if (!a) return a;
  const normalizedStatus = normalizeAppointmentStatus(a.appointmentStatus || a.status);
  return {
    id: a.appointmentId,
    appointmentId: a.appointmentId,
    doctorId: a.doctor?.doctorId,
    doctorName: a.doctor?.doctorName,
    patientId: a.patient?.patientId,
    patientName: a.patient?.patientName,
    date: a.appointmentDate,
    appointmentDate: a.appointmentDate,
    appointmentStatus: normalizedStatus,
    status: normalizedStatus.toLowerCase(),
    remark: a.remark,
    remarks: a.remark,
  };
}

const appointmentService = {
  // Patient — get own appointments
  async getMyAppointments() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/patient/${encodeURIComponent(user?.id)}`);
    const list = response.data;
    return Array.isArray(list) ? list.map(mapAppointment) : [];
  },

  // Patient — appointment stats
  async getPatientStats() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/patient/${encodeURIComponent(user?.id)}/stats`);
    return response.data; // { total, pending, approved, completed, cancelled, rejected }
  },

  // Doctor — appointment stats
  async getDoctorStats(doctorId) {
    const response = await api.get(`/appointments/doctor/${encodeURIComponent(doctorId)}/stats`);
    return response.data;
  },

  // Patient
  async bookAppointment(data) {
    // Frontend sends { doctorId, date }, transform to backend format
    const user = authService.getUser();
    const body = {
      patient: { patientId: data.patientId || user?.id },
      doctor: { doctorId: data.doctorId },
      appointmentDate: data.date || data.appointmentDate,
    };
    const response = await api.post('/appointments/book', body);
    return mapAppointment(response.data);
  },

  async getAppointmentById(id) {
    const response = await api.get(`/appointments/${encodeURIComponent(id)}`);
    return mapAppointment(response.data);
  },

  async cancelAppointment(id) {
    const response = await api.delete(`/appointments/cancel/${encodeURIComponent(id)}`);
    return mapAppointment(response.data);
  },

  // Doctor — get own appointments (JWT-based)
  async getDoctorAppointments() {
    const response = await api.get('/doctors/my/appointments');
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },

  async approveAppointment(id) {
    const response = await api.put(`/appointments/status/${encodeURIComponent(id)}`, {
      status: 'APPROVED',
      remark: 'Approved',
    });
    return mapAppointment(response.data);
  },

  async rejectAppointment(id) {
    const response = await api.put(`/appointments/status/${encodeURIComponent(id)}`, {
      status: 'REJECTED',
      remark: 'Rejected',
    });
    return mapAppointment(response.data);
  },

  async completeAppointment(id) {
    const response = await api.put(`/appointments/status/${encodeURIComponent(id)}`, {
      status: 'COMPLETED',
      remark: 'Completed',
    });
    return mapAppointment(response.data);
  },

  async updateAppointmentStatus(id, status, remark) {
    const normalizedStatus = normalizeAppointmentStatus(status);
    const payload = {
      status: normalizedStatus,
      remark,
    };

    const verifyUpdatedStatus = async () => {
      try {
        const verifyResponse = await api.get(`/appointments/${encodeURIComponent(id)}`);
        const actualStatus = normalizeAppointmentStatus(
          verifyResponse?.data?.appointmentStatus || verifyResponse?.data?.status
        );
        if (actualStatus === normalizedStatus) return verifyResponse.data;
      } catch {
        // Ignore verification call failures.
      }
      return null;
    };

    try {
      const response = await api.put(`/appointments/status/${encodeURIComponent(id)}`, payload);
      return response.data;
    } catch (error) {
      const verifiedAfterFirstError = await verifyUpdatedStatus();
      if (verifiedAfterFirstError) return verifiedAfterFirstError;

      // Some backends use NO_SHOW while UI uses MISSED.
      const statusCode = error?.response?.status;
      const backendMessage = String(getErrorMessage(error));
      const enumMismatchLikely = /enum|invalid|status|missed|no[_\s-]?show/i.test(backendMessage);
      const backendExplicitlySupportsMissed = /allowed values?.*MISSED/i.test(backendMessage);
      const backendMentionsNoShow = /no[_\s-]?show/i.test(backendMessage);
      const shouldTryNoShow =
        normalizedStatus === 'MISSED' &&
        ![401, 403, 404].includes(statusCode) &&
        !backendExplicitlySupportsMissed &&
        (statusCode === 400 || statusCode === 409 || statusCode === 422 || backendMentionsNoShow || enumMismatchLikely);

      if (shouldTryNoShow) {
        try {
          const fallbackResponse = await api.put(`/appointments/status/${encodeURIComponent(id)}`, {
            status: 'NO_SHOW',
            remark,
          });
          return fallbackResponse.data;
        } catch (fallbackError) {
          const verifiedAfterFallbackError = await verifyUpdatedStatus();
          if (verifiedAfterFallbackError) return verifiedAfterFallbackError;

          const combinedError = error;
          combinedError.frontendDebug = {
            attemptedStatuses: ['MISSED', 'NO_SHOW'],
            firstAttempt: {
              statusCode: error?.response?.status,
              message: getErrorMessage(error),
            },
            secondAttempt: {
              statusCode: fallbackError?.response?.status,
              message: getErrorMessage(fallbackError),
            },
          };
          throw combinedError;
        }
      }

      throw error;
    }
  },

  // Admin
  async getAllAppointments() {
    const response = await api.get('/appointments/all');
    const list = response.data;
    return Array.isArray(list) ? list.map(mapAppointment) : [];
  },

  async getAppointmentsByDate(date) {
    const response = await api.get('/appointments/date', { params: { date } });
    const list = response.data;
    return Array.isArray(list) ? list.map(mapAppointment) : [];
  },

  async deleteAppointment(id) {
    const response = await api.delete(`/appointments/delete/${encodeURIComponent(id)}`);
    return mapAppointment(response.data);
  },

  async updateAppointment(data) {
    const response = await api.put('/appointments/update', data);
    return mapAppointment(response.data);
  },

  // ── Patient dashboard widgets ──────────────────────────
  async getUpcomingAppointment() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/patient/${encodeURIComponent(user?.id)}/upcoming`);
    return response.data ? mapAppointment(response.data) : null;
  },

  async getHistoryChart() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/patient/${encodeURIComponent(user?.id)}/history-chart`);
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },

  async getRecentDoctors() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/patient/${encodeURIComponent(user?.id)}/recent-doctors`);
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },

  async getPendingFeedback() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/patient/${encodeURIComponent(user?.id)}/pending-feedback`);
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },

  async getMonthlySummary() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/patient/${encodeURIComponent(user?.id)}/monthly-summary`);
    return response.data; // { visitsThisMonth, favouriteSpeciality }
  },

  // ── Doctor dashboard widgets ───────────────────────────
  async getDoctorToday() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/doctor/${encodeURIComponent(user?.id)}/today`);
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },

  async getDoctorPendingRequests() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/doctor/${encodeURIComponent(user?.id)}/pending-requests`);
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },

  async getDoctorWeeklyTrend() {
    const user = authService.getUser();
    const response = await api.get(`/appointments/doctor/${encodeURIComponent(user?.id)}/weekly-trend`);
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },
};

export default appointmentService;
