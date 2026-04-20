import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff,
  FiMapPin, FiDollarSign, FiHome,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  { value: 'patient', label: 'Patient' },
  { value: 'doctor', label: 'Doctor' },
  { value: 'admin', label: 'Admin' },
];

const GENDERS = ['Male', 'Female', 'Other'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const SPECIALITIES = [
  'General Medicine', 'Cardiology', 'Dermatology', 'Neurology',
  'Orthopedics', 'Pediatrics', 'Psychiatry', 'Gynecology', 'ENT',
  'Ophthalmology', 'Urology', 'Oncology',
];

const INITIAL_FORM = {
  role: 'patient',
  name: '',
  email: '',
  phone: '',
  password: '',
  // Patient-specific
  gender: '',
  age: '',
  bloodGroup: '',
  address: '',
  // Doctor-specific
  speciality: '',
  location: '',
  hospitalName: '',
  chargedPerVisit: '',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const isPatient = form.role === 'patient';
  const isDoctor = form.role === 'doctor';

  const validate = () => {
    const errs = {};

    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.phone.trim()) errs.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(form.phone.replace(/[\s+-]/g, '').slice(-10))) errs.phone = 'Phone must be 10 digits';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';

    if (isPatient) {
      if (!form.gender) errs.gender = 'Gender is required';
      if (!form.age) errs.age = 'Age is required';
      else {
        const ageNum = parseInt(form.age, 10);
        if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) errs.age = 'Age must be between 1 and 120';
      }
    }

    if (isDoctor) {
      if (!form.speciality) errs.speciality = 'Speciality is required';
      if (!form.location.trim()) errs.location = 'Location is required';
      if (!form.hospitalName.trim()) errs.hospitalName = 'Hospital name is required';
      if (!form.chargedPerVisit) errs.chargedPerVisit = 'Consultation fee is required';
      else if (parseFloat(form.chargedPerVisit) <= 0) errs.chargedPerVisit = 'Fee must be greater than 0';
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      await register(form);
      toast.success('Registration successful! Please log in.');
      navigate('/login');
    } catch (err) {
      const status = err.response?.status;
      const respData = err.response?.data;
      const msg = respData?.message || 'Registration failed. Please try again.';

      if (status === 409) {
        setErrors((prev) => ({ ...prev, email: msg }));
      }

      // Handle 400 validation errors — backend sends { data: { fieldName: "error" } }
      if (status === 400 && respData?.data && typeof respData.data === 'object') {
        const fieldErrors = {};
        for (const [field, fieldMsg] of Object.entries(respData.data)) {
          if (field === 'patientName' || field === 'doctorName' || field === 'adminName') fieldErrors.name = fieldMsg;
          else if (field === 'mobileNo' || field === 'contactNumber') fieldErrors.phone = fieldMsg;
          else fieldErrors[field] = fieldMsg;
        }
        setErrors((prev) => ({ ...prev, ...fieldErrors }));
      }

      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleRoleChange = (e) => {
    setForm({ ...INITIAL_FORM, role: e.target.value });
    setErrors({});
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '520px' }}>
        <div className="auth-header">
          <h2>Create Account</h2>
          <p>Join BookMyDoctor today</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Role */}
          <div className="mb-3">
            <label htmlFor="role" className="form-label">I am a</label>
            <select
              id="role"
              name="role"
              className={`form-select ${errors.role ? 'is-invalid' : ''}`}
              value={form.role}
              onChange={handleRoleChange}
            >
              {ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Name */}
          <div className="mb-3">
            <label htmlFor="name" className="form-label">
              {isDoctor ? 'Doctor Name' : 'Full Name'}
            </label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiUser size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="name"
                type="text"
                name="name"
                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                placeholder={isDoctor ? 'Dr. John Smith' : 'John Doe'}
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
              />
              {errors.name && <div className="invalid-feedback">{errors.name}</div>}
            </div>
          </div>

          {/* Email */}
          <div className="mb-3">
            <label htmlFor="reg-email" className="form-label">Email Address</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiMail size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="reg-email"
                type="email"
                name="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>
          </div>

          {/* Phone */}
          <div className="mb-3">
            <label htmlFor="phone" className="form-label">Phone Number</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiPhone size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="phone"
                type="tel"
                name="phone"
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                placeholder="1234567890"
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
              {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
            </div>
          </div>

          {/* Password */}
          <div className="mb-3">
            <label htmlFor="reg-password" className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiLock size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-group-text"
                style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)', cursor: 'pointer' }}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
              {errors.password && <div className="invalid-feedback">{errors.password}</div>}
            </div>
          </div>

          {/* ── Patient-specific fields ── */}
          {isPatient && (
            <>
              <hr className="my-3" style={{ borderColor: 'var(--color-border)' }} />
              <p className="mb-3" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                Patient Details
              </p>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label htmlFor="gender" className="form-label">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    className={`form-select ${errors.gender ? 'is-invalid' : ''}`}
                    value={form.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                  {errors.gender && <div className="invalid-feedback">{errors.gender}</div>}
                </div>
                <div className="col-6">
                  <label htmlFor="age" className="form-label">Age</label>
                  <input
                    id="age"
                    type="number"
                    name="age"
                    className={`form-control ${errors.age ? 'is-invalid' : ''}`}
                    placeholder="25"
                    value={form.age}
                    onChange={handleChange}
                    min="1"
                    max="120"
                  />
                  {errors.age && <div className="invalid-feedback">{errors.age}</div>}
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label htmlFor="bloodGroup" className="form-label">Blood Group <small className="text-muted">(optional)</small></label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    className="form-select"
                    value={form.bloodGroup}
                    onChange={handleChange}
                  >
                    <option value="">Select</option>
                    {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="col-6">
                  <label htmlFor="address" className="form-label">Address <small className="text-muted">(optional)</small></label>
                  <input
                    id="address"
                    type="text"
                    name="address"
                    className="form-control"
                    placeholder="City, State"
                    value={form.address}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </>
          )}

          {/* ── Doctor-specific fields ── */}
          {isDoctor && (
            <>
              <hr className="my-3" style={{ borderColor: 'var(--color-border)' }} />
              <p className="mb-3" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                Doctor Details
              </p>

              <div className="mb-3">
                <label htmlFor="speciality" className="form-label">Speciality</label>
                <select
                  id="speciality"
                  name="speciality"
                  className={`form-select ${errors.speciality ? 'is-invalid' : ''}`}
                  value={form.speciality}
                  onChange={handleChange}
                >
                  <option value="">Select Speciality</option>
                  {SPECIALITIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.speciality && <div className="invalid-feedback">{errors.speciality}</div>}
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label htmlFor="location" className="form-label">Location</label>
                  <div className="input-group">
                    <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                      <FiMapPin size={16} color="var(--color-text-muted)" />
                    </span>
                    <input
                      id="location"
                      type="text"
                      name="location"
                      className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                      placeholder="City"
                      value={form.location}
                      onChange={handleChange}
                    />
                    {errors.location && <div className="invalid-feedback">{errors.location}</div>}
                  </div>
                </div>
                <div className="col-6">
                  <label htmlFor="hospitalName" className="form-label">Hospital Name</label>
                  <div className="input-group">
                    <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                      <FiHome size={16} color="var(--color-text-muted)" />
                    </span>
                    <input
                      id="hospitalName"
                      type="text"
                      name="hospitalName"
                      className={`form-control ${errors.hospitalName ? 'is-invalid' : ''}`}
                      placeholder="Hospital"
                      value={form.hospitalName}
                      onChange={handleChange}
                    />
                    {errors.hospitalName && <div className="invalid-feedback">{errors.hospitalName}</div>}
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="chargedPerVisit" className="form-label">Consultation Fee (₹)</label>
                <div className="input-group">
                  <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                    <FiDollarSign size={16} color="var(--color-text-muted)" />
                  </span>
                  <input
                    id="chargedPerVisit"
                    type="number"
                    name="chargedPerVisit"
                    className={`form-control ${errors.chargedPerVisit ? 'is-invalid' : ''}`}
                    placeholder="500"
                    value={form.chargedPerVisit}
                    onChange={handleChange}
                    min="1"
                  />
                  {errors.chargedPerVisit && <div className="invalid-feedback">{errors.chargedPerVisit}</div>}
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary-bmd btn-ripple w-100 py-2 mt-2"
            disabled={loading}
            style={{ fontSize: '1rem' }}
          >
            {loading ? (
              <span className="d-flex align-items-center justify-content-center gap-2">
                <span className="spinner-border spinner-border-sm" role="status" />
                Creating Account...
              </span>
            ) : 'Create Account'}
          </button>
        </form>

        <p className="text-center mt-3 mb-0" style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
