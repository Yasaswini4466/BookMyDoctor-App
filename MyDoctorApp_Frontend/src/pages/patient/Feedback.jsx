import { useState, useEffect } from 'react';
import { FiStar, FiSend, FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';
import feedbackService from '../../services/feedbackService';
import doctorService from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Feedback() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [errors, setErrors] = useState({});

  // Slot tracking
  const [slots, setSlots] = useState(null); // { completedVisits, feedbacksGiven, remainingSlots }
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await doctorService.getAllDoctors();
        setDoctors(data);
      } catch {
        toast.error('Failed to load doctors list.');
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  // Load slot info whenever doctor changes
  useEffect(() => {
    if (!doctorId || !user?.id) {
      setSlots(null);
      return;
    }
    setLoadingSlots(true);
    feedbackService.getFeedbackSlots(user.id, doctorId)
      .then(data => setSlots(data))
      .catch(() => setSlots(null))
      .finally(() => setLoadingSlots(false));
  }, [doctorId, user?.id]);

  const noSlotsLeft = slots !== null && slots.remainingSlots === 0;
  const canSubmit   = slots !== null && slots.remainingSlots > 0;

  const validate = () => {
    const errs = {};
    if (!doctorId) errs.doctorId = 'Please select a doctor';
    if (rating === 0) errs.rating = 'Please select a rating';
    if (!comment.trim()) errs.comment = 'Please enter a comment';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (noSlotsLeft) {
      toast.error('You have already used all feedback slots for this doctor.');
      return;
    }

    setLoading(true);
    try {
      await feedbackService.submitFeedback({
        rating,
        feedbackComment: comment,
        patient: { patientId: user.id },
        doctor: { doctorId: parseInt(doctorId, 10) },
      });
      toast.success('Feedback submitted. Thank you!');
      setRating(0);
      setComment('');
      setDoctorId('');
      setSlots(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h4 className="mb-1" style={{ fontWeight: 800 }}>Submit Feedback</h4>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
        You may submit one feedback per completed consultation.
      </p>

      <div className="bmd-card" style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSubmit} noValidate>

          {/* Doctor Selection */}
          <div className="mb-3">
            <label className="form-label">Select Doctor</label>
            <select
              className={`form-select ${errors.doctorId ? 'is-invalid' : ''}`}
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setErrors({ ...errors, doctorId: '' });
                setSlots(null);
              }}
              disabled={loadingDoctors}
            >
              <option value="">{loadingDoctors ? 'Loading doctors...' : '-- Select a Doctor --'}</option>
              {doctors.map((doc) => (
                <option key={doc.doctorId} value={doc.doctorId}>
                  {doc.doctorName} — {doc.speciality}
                </option>
              ))}
            </select>
            {errors.doctorId && <div className="invalid-feedback">{errors.doctorId}</div>}
          </div>

          {/* Slot info banner — shown after doctor selected */}
          {doctorId && (
            <div className="mb-3">
              {loadingSlots ? (
                <div style={{ height: 44, background: 'var(--color-border-light)', borderRadius: 'var(--radius-md)', animation: 'pulse 1.5s infinite' }} />
              ) : slots === null ? null : noSlotsLeft ? (
                <div className="d-flex align-items-center gap-2 p-3" style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius-md)' }}>
                  <FiAlertCircle size={18} color="#dc2626" style={{ flexShrink: 0 }} />
                  <div>
                    <span style={{ fontWeight: 700, color: '#dc2626', fontSize: '0.9rem' }}>
                      No feedback slots remaining
                    </span>
                    <div style={{ fontSize: '0.8rem', color: '#7f1d1d', marginTop: 2 }}>
                      You visited this doctor {slots.completedVisits} time{slots.completedVisits !== 1 ? 's' : ''} and have already submitted {slots.feedbacksGiven} feedback{slots.feedbacksGiven !== 1 ? 's' : ''}.
                      Complete another appointment to unlock a new slot.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="d-flex align-items-center gap-2 p-3" style={{ background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 'var(--radius-md)' }}>
                  <FiInfo size={18} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                  <div>
                    <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '0.9rem' }}>
                      {slots.remainingSlots} feedback slot{slots.remainingSlots !== 1 ? 's' : ''} available
                    </span>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                      {slots.completedVisits} completed visit{slots.completedVisits !== 1 ? 's' : ''} &nbsp;·&nbsp;
                      {slots.feedbacksGiven} feedback{slots.feedbacksGiven !== 1 ? 's' : ''} given
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Form body — only shown when slots are available */}
          {(!doctorId || canSubmit) && (
            <>
              {/* Star Rating */}
              <div className="mb-3">
                <label className="form-label">Rating</label>
                <div className="d-flex gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="btn p-0 border-0"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      style={{ background: 'none', cursor: 'pointer' }}
                      role="radio"
                      aria-checked={rating === star}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    >
                      <FiStar
                        size={28}
                        fill={(hoverRating || rating) >= star ? '#eab308' : 'none'}
                        stroke={(hoverRating || rating) >= star ? '#eab308' : '#cbd5e1'}
                      />
                    </button>
                  ))}
                </div>
                {errors.rating && <small className="text-danger">{errors.rating}</small>}
              </div>

              {/* Comment */}
              <div className="mb-4">
                <label htmlFor="comment" className="form-label">Comment</label>
                <textarea
                  id="comment"
                  className={`form-control ${errors.comment ? 'is-invalid' : ''}`}
                  rows={4}
                  placeholder="Share your experience with this doctor..."
                  value={comment}
                  onChange={(e) => { setComment(e.target.value); if (errors.comment) setErrors({ ...errors, comment: '' }); }}
                />
                {errors.comment && <div className="invalid-feedback">{errors.comment}</div>}
              </div>

              <button
                type="submit"
                className="btn btn-primary-bmd btn-ripple d-flex align-items-center gap-2"
                disabled={loading || noSlotsLeft}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm" role="status" /> Submitting...</>
                ) : (
                  <><FiSend size={16} /> Submit Feedback</>
                )}
              </button>
            </>
          )}

        </form>
      </div>
    </div>
  );
}
