import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiRefreshCw, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [captchaInput, setCaptchaInput] = useState('');
  const [captcha, setCaptcha] = useState({ captchaId: '', imageBase64: '' });
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const data = await authService.getCaptcha();
      setCaptcha({ captchaId: data.captchaId || '', imageBase64: data.imageBase64 || '' });
      setCaptchaInput('');
    } catch {
      // CAPTCHA is optional â€” backend might not require it
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => { loadCaptcha(); }, [loadCaptcha]);

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (captcha.captchaId && !captchaInput.trim()) errs.captcha = 'Please enter the CAPTCHA';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const user = await login(form.email, form.password, captcha.captchaId, captchaInput);
      toast.success('Welcome back!');
      const role = user.role?.toLowerCase();
      if (role === 'doctor') navigate('/doctor/dashboard');
      else if (role === 'admin') navigate('/admin/dashboard');
      else navigate('/patient/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(msg);
      // Refresh CAPTCHA on any failure
      loadCaptcha();
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p>Sign in to your BookMyDoctor account</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email Address</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiMail size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="email"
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

          {/* Password */}
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiLock size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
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

          {/* CAPTCHA â€” shown only when backend provides one */}
          {captcha.captchaId && (
            <div className="mb-3">
              <label className="form-label d-flex align-items-center gap-1">
                <FiShield size={14} /> Security Verification
              </label>
              <div
                style={{
                  background: 'var(--color-bg)',
                  border: '1.5px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '0.5rem',
                }}
              >
                {captchaLoading ? (
                  <div style={{ width: 180, height: 54, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className="spinner-border spinner-border-sm" />
                  </div>
                ) : (
                  <img
                    src={`data:image/png;base64,${captcha.imageBase64}`}
                    alt="CAPTCHA"
                    style={{ height: '54px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border-light)', userSelect: 'none' }}
                  />
                )}
                <button
                  type="button"
                  onClick={loadCaptcha}
                  disabled={captchaLoading}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)', padding: '4px', borderRadius: '50%' }}
                  title="Refresh CAPTCHA"
                >
                  <FiRefreshCw size={18} className={captchaLoading ? 'spin' : ''} />
                </button>
              </div>
              <input
                type="text"
                className={`form-control ${errors.captcha ? 'is-invalid' : ''}`}
                placeholder="Type the characters shown above"
                value={captchaInput}
                onChange={(e) => { setCaptchaInput(e.target.value); if (errors.captcha) setErrors({ ...errors, captcha: '' }); }}
                autoComplete="off"
              />
              {errors.captcha && <div className="invalid-feedback">{errors.captcha}</div>}
            </div>
          )}

          {/* Forgot password link */}
          <div className="d-flex justify-content-end mb-3">
            <Link to="/forgot-password" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-primary)' }}>
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="btn btn-primary-bmd btn-ripple w-100 py-2"
            disabled={loading}
            style={{ fontSize: '1rem' }}
          >
            {loading ? (
              <span className="d-flex align-items-center justify-content-center gap-2">
                <span className="spinner-border spinner-border-sm" role="status" />
                Signing in...
              </span>
            ) : 'Sign In'}
          </button>
        </form>

        <p className="text-center mt-3 mb-0" style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ fontWeight: 600 }}>Register</Link>
        </p>
      </div>
    </div>
  );
}
