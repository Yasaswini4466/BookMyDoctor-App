import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLock, FiEye, FiEyeOff, FiCheckCircle } from 'react-icons/fi';
import authService from '../services/authService';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [show, setShow] = useState({ newPassword: false, confirmPassword: false });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const email = sessionStorage.getItem('bmd_reset_email') || '';

  useEffect(() => {
    if (!email) navigate('/forgot-password');
  }, [email, navigate]);

  const validate = () => {
    const errs = {};
    if (!form.newPassword) errs.newPassword = 'New password is required.';
    else if (form.newPassword.length < 6) errs.newPassword = 'Password must be at least 6 characters.';
    if (!form.confirmPassword) errs.confirmPassword = 'Please confirm your password.';
    else if (form.newPassword !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match.';
    return errs;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const toggleShow = (field) => setShow({ ...show, [field]: !show[field] });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      await authService.resetPassword(email, form.newPassword);
      setSuccess(true);
      // Clean up session storage
      sessionStorage.removeItem('bmd_reset_email');
      sessionStorage.removeItem('bmd_reset_otp');
      toast.success('Password reset successfully!');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Password reset failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-card text-center">
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(34,197,94,0.12)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <FiCheckCircle size={36} />
          </div>
          <h2 style={{ marginBottom: '0.5rem' }}>Password Reset!</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
            Your password has been reset successfully. Redirecting to login...
          </p>
          <Link to="/login" className="btn btn-primary-bmd btn-ripple px-4 py-2">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Step indicator */}
        <div className="d-flex gap-2 mb-4 justify-content-center">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'var(--color-primary)',
                color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '0.85rem',
              }}
            >
              {s}
            </div>
          ))}
        </div>

        <div className="auth-header">
          <h2>Reset Password</h2>
          <p>Enter your new password for <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{email}</span></p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* New Password */}
          <div className="mb-3">
            <label htmlFor="new-password" className="form-label">New Password</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiLock size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="new-password"
                type={show.newPassword ? 'text' : 'password'}
                name="newPassword"
                className={`form-control ${errors.newPassword ? 'is-invalid' : ''}`}
                placeholder="At least 6 characters"
                value={form.newPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-group-text"
                style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)', cursor: 'pointer' }}
                onClick={() => toggleShow('newPassword')}
                aria-label={show.newPassword ? 'Hide password' : 'Show password'}
              >
                {show.newPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
              {errors.newPassword && <div className="invalid-feedback">{errors.newPassword}</div>}
            </div>
          </div>

          {/* Confirm Password */}
          <div className="mb-4">
            <label htmlFor="confirm-password" className="form-label">Confirm Password</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiLock size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="confirm-password"
                type={show.confirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                placeholder="Repeat your new password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-group-text"
                style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)', cursor: 'pointer' }}
                onClick={() => toggleShow('confirmPassword')}
                aria-label={show.confirmPassword ? 'Hide password' : 'Show password'}
              >
                {show.confirmPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
              {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary-bmd btn-ripple w-100 py-2 d-flex align-items-center justify-content-center gap-2"
            disabled={loading}
            style={{ fontSize: '1rem' }}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm" /> Resetting...</>
            ) : 'Reset Password'}
          </button>
        </form>

        <p className="text-center mt-3 mb-0" style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          <Link to="/login" style={{ fontWeight: 600 }}>Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
