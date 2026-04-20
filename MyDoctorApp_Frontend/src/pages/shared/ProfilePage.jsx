import { useState, useEffect } from 'react';
import {
  FiUser, FiMail, FiPhone, FiMapPin, FiCalendar, FiHeart,
  FiEdit2, FiSave, FiX, FiEye, FiEyeOff,
  FiBriefcase, FiDollarSign, FiHome, FiActivity,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import Avatar from '../../components/Avatar';
import toast from 'react-hot-toast';

/* ── info row component ─────────────────────────────────── */
function InfoRow({ icon, label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="d-flex align-items-start gap-3 py-2">
      <div style={{
        width: 36, height: 36, borderRadius: '10px',
        background: 'var(--color-bg)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>{label}</div>
        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{value}</div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const role = user?.role;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    try {
      let res;
      if (role === 'patient') {
        res = await api.get(`/patients/${encodeURIComponent(user.id)}`);
      } else if (role === 'doctor') {
        res = await api.get(`/doctors/${encodeURIComponent(user.id)}`);
      } else {
        res = await api.get(`/admin/${encodeURIComponent(user.id)}`);
      }
      setProfile(res.data);
    } catch {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  /* ── derived display data ─────────────────────────────── */
  const displayName =
    profile?.patientName || profile?.doctorName || profile?.adminName || user?.userName || 'User';

  const initials = displayName
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const roleBadge = role === 'patient' ? 'Patient' : role === 'doctor' ? 'Doctor' : 'Administrator';

  /* ── edit mode helpers ────────────────────────────────── */
  const startEditing = () => {
    if (role === 'patient') {
      setForm({
        patientName: profile?.patientName || '',
        email: profile?.email || '',
        mobileNo: profile?.mobileNo || '',
        gender: profile?.gender || '',
        age: profile?.age || '',
        bloodGroup: profile?.bloodGroup || '',
        address: profile?.address || '',
        password: '',
      });
    } else if (role === 'doctor') {
      setForm({
        doctorName: profile?.doctorName || '',
        email: profile?.email || '',
        mobileNo: profile?.mobileNo || '',
        speciality: profile?.speciality || '',
        location: profile?.location || '',
        hospitalName: profile?.hospitalName || '',
        chargedPerVisit: profile?.chargedPerVisit || '',
        password: '',
      });
    } else {
      setForm({
        adminName: profile?.adminName || '',
        email: profile?.email || '',
        contactNumber: profile?.contactNumber || '',
        password: '',
      });
    }
    setEditing(true);
  };

  const cancelEditing = () => { setEditing(false); setForm({}); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...form };
      if (!data.password) delete data.password;

      if (role === 'patient') {
        data.patientId = user.id;
        await api.put('/patients/update', data);
      } else if (role === 'doctor') {
        data.doctorId = user.id;
        await api.put('/doctors/update', data);
      } else {
        data.adminId = user.id;
        await api.put('/admin/update', data);
      }
      toast.success('Profile updated successfully.');
      setEditing(false);
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  /* ── loading / error ──────────────────────────────────── */
  if (loading) return <Loader text="Loading profile..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchProfile} />;

  /* ──────────────────────────────────────────────────────── */
  /* ── EDIT MODE                                          ── */
  /* ──────────────────────────────────────────────────────── */
  if (editing) {
    return (
      <div className="animate-fade-in">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h4 style={{ fontWeight: 700, margin: 0 }}>Edit Profile</h4>
          <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1" onClick={cancelEditing}>
            <FiX size={14} /> Cancel
          </button>
        </div>

        <div className="bmd-card" style={{ maxWidth: '600px' }}>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name={role === 'patient' ? 'patientName' : role === 'doctor' ? 'doctorName' : 'adminName'}
                className="form-control"
                value={form[role === 'patient' ? 'patientName' : role === 'doctor' ? 'doctorName' : 'adminName'] || ''}
                onChange={handleChange} required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" name="email" className="form-control" value={form.email || ''} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Mobile No</label>
              <input
                type="tel"
                name={role === 'admin' ? 'contactNumber' : 'mobileNo'}
                className="form-control"
                value={form[role === 'admin' ? 'contactNumber' : 'mobileNo'] || ''}
                onChange={handleChange}
              />
            </div>

            {role === 'patient' && (
              <>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label">Gender</label>
                    <select name="gender" className="form-select" value={form.gender || ''} onChange={handleChange}>
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label">Age</label>
                    <input name="age" type="number" className="form-control" value={form.age || ''} onChange={handleChange} min="1" max="120" />
                  </div>
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label">Blood Group</label>
                    <select name="bloodGroup" className="form-select" value={form.bloodGroup || ''} onChange={handleChange}>
                      <option value="">Select</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label">Address</label>
                    <input name="address" type="text" className="form-control" value={form.address || ''} onChange={handleChange} />
                  </div>
                </div>
              </>
            )}

            {role === 'doctor' && (
              <>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label">Speciality</label>
                    <input name="speciality" type="text" className="form-control" value={form.speciality || ''} onChange={handleChange} />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Charged Per Visit (₹)</label>
                    <input name="chargedPerVisit" type="number" className="form-control" value={form.chargedPerVisit || ''} onChange={handleChange} min="1" />
                  </div>
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label">Location</label>
                    <input name="location" type="text" className="form-control" value={form.location || ''} onChange={handleChange} />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Hospital Name</label>
                    <input name="hospitalName" type="text" className="form-control" value={form.hospitalName || ''} onChange={handleChange} />
                  </div>
                </div>
              </>
            )}

            <div className="mb-4">
              <label className="form-label">New Password <small className="text-muted">(leave blank to keep current)</small></label>
              <div className="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password" className="form-control" placeholder="New password"
                  value={form.password || ''} onChange={handleChange} autoComplete="new-password"
                />
                <button type="button" className="input-group-text" style={{ cursor: 'pointer' }}
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary-bmd btn-ripple d-flex align-items-center gap-2" disabled={saving}>
              {saving ? <><span className="spinner-border spinner-border-sm" /> Saving...</> : <><FiSave size={16} /> Save Changes</>}
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* ──────────────────────────────────────────────────────── */
  /* ── VIEW MODE (default)                                ── */
  /* ──────────────────────────────────────────────────────── */
  return (
    <div className="animate-fade-in">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h4 style={{ fontWeight: 700, margin: 0 }}>My Profile</h4>
        <button className="btn btn-primary-bmd btn-sm d-flex align-items-center gap-1" onClick={startEditing}>
          <FiEdit2 size={14} /> Edit Profile
        </button>
      </div>

      {/* ── Profile Header Card ──────────────────────────── */}
      <div className="bmd-card mb-4">
        <div className="d-flex flex-column flex-sm-row align-items-center gap-4">
          <Avatar
            name={displayName}
            seed={user?.id != null ? String(user.id) : undefined}
            role={role}
            gender={profile?.gender}
            size={96}
            fontSize={36}
            style={{ boxShadow: '0 8px 24px rgba(14,165,164,0.25)', flexShrink: 0 }}
          />

          <div className="text-center text-sm-start">
            <h3 style={{ fontWeight: 700, margin: '0 0 4px 0', color: 'var(--color-text-primary)' }}>
              {displayName}
            </h3>
            <span style={{
              display: 'inline-block', padding: '4px 14px', borderRadius: '20px',
              fontSize: '0.8rem', fontWeight: 600,
              background: role === 'doctor' ? 'rgba(5,150,105,0.1)' : role === 'admin' ? 'rgba(124,58,237,0.1)' : 'rgba(8,145,178,0.1)',
              color: role === 'doctor' ? '#059669' : role === 'admin' ? '#7c3aed' : '#0891b2',
            }}>
              {roleBadge}
            </span>
            {profile?.email && (
              <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginTop: 6 }}>
                {profile.email}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Details Card ─────────────────────────────────── */}
      <div className="bmd-card">
        <h6 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--color-text-primary)' }}>
          {role === 'doctor' ? 'Professional Details' : role === 'admin' ? 'Account Details' : 'Personal Details'}
        </h6>

        <div style={{ borderTop: '1px solid var(--color-border)' }}>
          <InfoRow icon={<FiMail size={16} color="var(--color-primary)" />} label="Email Address" value={profile?.email} />
          <InfoRow icon={<FiPhone size={16} color="var(--color-primary)" />} label="Mobile Number" value={profile?.mobileNo || profile?.contactNumber} />

          {role === 'patient' && (
            <>
              <InfoRow icon={<FiUser size={16} color="#7c3aed" />} label="Gender" value={profile?.gender} />
              <InfoRow icon={<FiCalendar size={16} color="#d97706" />} label="Age" value={profile?.age ? `${profile.age} years` : null} />
              <InfoRow icon={<FiHeart size={16} color="#dc2626" />} label="Blood Group" value={profile?.bloodGroup} />
              <InfoRow icon={<FiMapPin size={16} color="#059669" />} label="Address" value={profile?.address} />
            </>
          )}

          {role === 'doctor' && (
            <>
              <InfoRow icon={<FiActivity size={16} color="#7c3aed" />} label="Speciality" value={profile?.speciality} />
              <InfoRow icon={<FiHome size={16} color="#d97706" />} label="Hospital" value={profile?.hospitalName} />
              <InfoRow icon={<FiMapPin size={16} color="#059669" />} label="Location" value={profile?.location} />
              <InfoRow icon={<FiDollarSign size={16} color="#2563eb" />} label="Consultation Fee" value={profile?.chargedPerVisit ? `₹${profile.chargedPerVisit}` : null} />
            </>
          )}

          {role === 'admin' && (
            <InfoRow icon={<FiBriefcase size={16} color="#7c3aed" />} label="Role" value="System Administrator" />
          )}
        </div>
      </div>
    </div>
  );
}
