import api from './api';

const AUTH_TOKEN_KEY = 'bmd_token';
const AUTH_USER_KEY = 'bmd_user';

const authService = {
  async getCaptcha() {
    const response = await api.get('/auth/captcha');
    // Returns { captchaId, imageBase64 }
    return response.data;
  },

  async login(email, password, captchaId, captchaInput) {
    const body = { userName: email, password };
    if (captchaId) body.captchaId = captchaId;
    if (captchaInput) body.captchaInput = captchaInput;
    const response = await api.post('/auth/login', body);
    // After api.js interceptor unwraps, response.data = { token, tokenType, userName, role, userId, profileId }
    const loginData = response.data;
    const token = loginData.token;
    const user = {
      id: loginData.profileId,       // patientId / doctorId / adminId (role-specific)
      userId: loginData.userId,      // User table ID
      userName: loginData.userName,
      role: loginData.role?.replace('ROLE_', '').toLowerCase(),  // ROLE_PATIENT → patient
    };
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    return user;
  },

  async register(userData) {
    const { role, name, email, phone, password } = userData;
    const mobileNo = phone.replace(/[\s+-]/g, '').slice(-10);

    if (role === 'patient') {
      const body = {
        patientName: name,
        mobileNo,
        email,
        password,
        bloodGroup: userData.bloodGroup || '',
        gender: userData.gender,
        age: parseInt(userData.age, 10),
        address: userData.address || '',
      };
      const response = await api.post('/patients/add', body);
      return response.data;

    } else if (role === 'doctor') {
      const body = {
        doctorName: name,
        speciality: userData.speciality,
        location: userData.location,
        hospitalName: userData.hospitalName,
        mobileNo,
        email,
        password,
        chargedPerVisit: parseFloat(userData.chargedPerVisit),
      };
      const response = await api.post('/auth/doctor/register', body);
      return response.data;

    } else if (role === 'admin') {
      const body = {
        adminName: name,
        contactNumber: mobileNo,
        email,
        password,
      };
      const response = await api.post('/auth/bootstrap-admin', body);
      return response.data;

    } else {
      throw new Error('Invalid role: ' + role);
    }
  },

  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  async verifyOtp(email, otp) {
    const response = await api.post('/auth/verify-otp', { email, otp });
    return response.data;
  },

  async resetPassword(email, newPassword) {
    const response = await api.post('/auth/reset-password', { email, newPassword });
    return response.data;
  },

  logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  },

  getToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  },

  getUser() {
    const userStr = localStorage.getItem(AUTH_USER_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return !!this.getToken();
  },

  getUserRole() {
    const user = this.getUser();
    return user?.role || null;
  },
};

export default authService;
