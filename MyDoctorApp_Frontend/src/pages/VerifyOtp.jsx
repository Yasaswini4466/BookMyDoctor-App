import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import authService from '../services/authService';
import toast from 'react-hot-toast';

export default function VerifyOtp() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = useRef([]);

  const email = sessionStorage.getItem('bmd_reset_email') || '';

  useEffect(() => {
    if (!email) navigate('/forgot-password');
    inputRefs.current[0]?.focus();
  }, [email, navigate]);

  const handleChange = (idx, value) => {
    // Allow only single digit
    const val = value.replace(/\D/g, '').slice(-1);
    const updated = [...otp];
    updated[idx] = val;
    setOtp(updated);
    setError('');
    // Auto-advance
    if (val && idx < 5) inputRefs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpStr = otp.join('');
    if (otpStr.length < 6) {
      setError('Please enter the complete 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      await authService.verifyOtp(email, otpStr);
      toast.success('OTP verified!');
      sessionStorage.setItem('bmd_reset_otp', otpStr);
      navigate('/reset-password');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid OTP. Please try again.';
      setError(msg);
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
                background: s <= 2 ? 'var(--color-primary)' : 'var(--color-border)',
                color: s <= 2 ? '#fff' : 'var(--color-text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.2s',
              }}
            >
              {s}
            </div>
          ))}
        </div>

        <div className="auth-header">
          <h2>Verify OTP</h2>
          <p>
            Enter the 6-digit code sent to{' '}
            <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{email}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* OTP boxes */}
          <div className="d-flex justify-content-center gap-2 mb-3" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className={`form-control text-center fw-bold ${error ? 'is-invalid' : ''}`}
                style={{
                  width: 48, height: 56, fontSize: '1.5rem',
                  borderRadius: 'var(--radius-md)',
                  border: `2px solid ${digit ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  transition: 'border-color 0.15s',
                }}
                aria-label={`OTP digit ${idx + 1}`}
              />
            ))}
          </div>

          {error && (
            <div
              className="text-center mb-3"
              style={{ fontSize: '0.875rem', color: 'var(--color-rejected)', fontWeight: 500 }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary-bmd btn-ripple w-100 py-2 d-flex align-items-center justify-content-center gap-2"
            disabled={loading}
            style={{ fontSize: '1rem' }}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm" /> Verifying...</>
            ) : (
              <>Verify OTP <FiArrowRight size={16} /></>
            )}
          </button>
        </form>

        <p className="text-center mt-3 mb-0" style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          Didn't receive OTP?{' '}
          <Link to="/forgot-password" style={{ fontWeight: 600 }}>
            Resend
          </Link>
          {' · '}
          <Link to="/login" className="d-inline-flex align-items-center gap-1" style={{ fontWeight: 600 }}>
            <FiArrowLeft size={13} /> Login
          </Link>
        </p>
      </div>
    </div>
  );
}
