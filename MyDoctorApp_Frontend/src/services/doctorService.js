import api from './api';

// Map backend Doctor entity → frontend doctor shape
function mapDoctor(d) {
  if (!d) return d;
  return {
    id: d.doctorId,
    doctorId: d.doctorId,
    name: d.doctorName,
    doctorName: d.doctorName,
    speciality: d.speciality,
    location: d.location,
    hospitalName: d.hospitalName,
    mobileNo: d.mobileNo,
    email: d.email,
    chargedPerVisit: d.chargedPerVisit,
    experience: 0,
    rating: 4.5,
  };
}

const doctorService = {
  async getAllDoctors(params = {}) {
    const response = await api.get('/doctors/list', { params });
    const list = response.data;     // unwrapped array of Doctor entities
    return Array.isArray(list) ? list.map(mapDoctor) : [];
  },

  async getDoctorById(id) {
    const response = await api.get(`/doctors/${encodeURIComponent(id)}`);
    return mapDoctor(response.data);
  },

  async getDoctorDetail(id) {
    const response = await api.get(`/doctors/${encodeURIComponent(id)}/detail`);
    return response.data; // full detail with averageRating, totalFeedbacks, availabilityDates
  },

  async addDoctor(data) {
    const response = await api.post('/doctors/add', data);
    return mapDoctor(response.data);
  },

  async updateDoctor(id, data) {
    const body = { ...data, doctorId: id };
    const response = await api.put('/doctors/update', body);
    return mapDoctor(response.data);
  },

  async deleteDoctor(id) {
    const response = await api.delete(`/doctors/remove/${encodeURIComponent(id)}`);
    return response.data;
  },

  // Availability (JWT-based — no doctor object needed)
  async getMyAvailability() {
    const response = await api.get('/doctors/my/availability');
    const list = response.data;
    return Array.isArray(list) ? list : [];
  },

  async getDoctorPerformance(doctorId) {
    const response = await api.get(`/doctors/${encodeURIComponent(doctorId)}/performance`);
    return response.data; // { avgRating, totalFeedbacks, completionRate, missedAppointments }
  },

  async addAvailability(data) {
    const response = await api.post('/doctors/my/availability', data);
    return response.data;
  },

  async updateAvailability(data) {
    const response = await api.put('/doctors/my/availability', data);
    return response.data;
  },

  async deleteAvailability(id) {
    const response = await api.delete(`/doctors/my/availability/${encodeURIComponent(id)}`);
    return response.data;
  },

  async getDoctorsBySpeciality(speciality) {
    const response = await api.get(`/doctors/speciality/${encodeURIComponent(speciality)}`);
    const list = response.data;
    return Array.isArray(list) ? list.map(mapDoctor) : [];
  },
};

export default doctorService;
