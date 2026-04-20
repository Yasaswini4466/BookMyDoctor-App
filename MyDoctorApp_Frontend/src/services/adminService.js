import api from './api';

// Map backend Patient entity → frontend shape
function mapPatient(p) {
  if (!p) return p;
  return {
    id: p.patientId,
    patientId: p.patientId,
    name: p.patientName,
    patientName: p.patientName,
    email: p.email,
    mobileNo: p.mobileNo,
    bloodGroup: p.bloodGroup,
    gender: p.gender,
    age: p.age,
    address: p.address,
  };
}

const adminService = {
  async getAllPatients() {
    const response = await api.get('/patients/all');
    const list = response.data;
    return Array.isArray(list) ? list.map(mapPatient) : [];
  },

  async getPatientById(id) {
    const response = await api.get(`/patients/${encodeURIComponent(id)}`);
    return response.data;
  },

  async deletePatient(id) {
    const response = await api.delete(`/patients/remove/${encodeURIComponent(id)}`);
    return response.data;
  },

  async addPatient(data) {
    const response = await api.post('/patients/add', data);
    return response.data;
  },

  async updatePatient(data) {
    const response = await api.put('/patients/update', data);
    return response.data;
  },

  async getAdminById(id) {
    const response = await api.get(`/admin/${encodeURIComponent(id)}`);
    return response.data;
  },

  async updateAdmin(data) {
    const response = await api.put('/admin/update', data);
    return response.data;
  },

  async deleteAdmin(id) {
    const response = await api.delete(`/admin/remove/${encodeURIComponent(id)}`);
    return response.data;
  },

  async getAllDoctors() {
    const response = await api.get('/doctors/list');
    return response.data;
  },

  async getAllAppointments() {
    const response = await api.get('/appointments/all');
    return response.data;
  },

  async getDashboardStats() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  async getReports() {
    const response = await api.get('/admin/reports');
    return response.data;
  },

  async getMonthlyGrowth() {
    const response = await api.get('/admin/dashboard/monthly-growth');
    return response.data; // { appointments: [{label,count}], patients: [{label,count}] }
  },

  async getInsights() {
    const response = await api.get('/admin/dashboard/insights');
    return response.data; // { topDoctor: {name,count}, mostBookedSpecialty: {name,count} }
  },

  async getAlerts() {
    const response = await api.get('/admin/dashboard/alerts');
    return response.data;
  },
};

export default adminService;
