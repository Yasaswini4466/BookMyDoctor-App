import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import authService from '../services/authService';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      toast.success('OTP sent to your email!');
      // Store email in sessionStorage so OTP/reset pages can use it
      sessionStorage.setItem('bmd_reset_email', email.trim());
      navigate('/verify-otp');
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message;
      if (status === 404) {
        setError('No account found with this email address.');
      } else if (status === 429) {
        setError('Too many requests. Please try again later.');
      } else {
        setError(msg || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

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
                background: s === 1 ? 'var(--color-primary)' : 'var(--color-border)',
                color: s === 1 ? '#fff' : 'var(--color-text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.2s',
              }}
            >
              {s}
            </div>
          ))}
        </div>

        <div className="auth-header">
          <h2>Forgot Password?</h2>
          <p>Enter your registered email to receive an OTP</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="reset-email" className="form-label">Email Address</label>
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
                <FiMail size={16} color="var(--color-text-muted)" />
              </span>
              <input
                id="reset-email"
                type="email"
                className={`form-control ${error ? 'is-invalid' : ''}`}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                autoComplete="email"
              />
              {error && <div className="invalid-feedback">{error}</div>}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary-bmd btn-ripple w-100 py-2 d-flex align-items-center justify-content-center gap-2"
            disabled={loading}
            style={{ fontSize: '1rem' }}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm" /> Sending OTP...</>
            ) : (
              <>Send OTP <FiArrowRight size={16} /></>
            )}
          </button>
        </form>

        <p className="text-center mt-3 mb-0" style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          <Link to="/login" className="d-inline-flex align-items-center gap-1" style={{ fontWeight: 600 }}>
            <FiArrowLeft size={14} /> Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
