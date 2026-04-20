import { useState, useEffect } from 'react';
import { FiStar, FiMessageSquare, FiUser } from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import Avatar from '../../components/Avatar';
import feedbackService from '../../services/feedbackService';
import doctorService from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';

/* ── Star display ───────────────────────────────── */
function StarRating({ value = 0, max = 5 }) {
  return (
    <span className="d-flex align-items-center gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <FiStar
          key={i}
          size={14}
          fill={i < Math.round(value) ? '#f59e0b' : 'none'}
          stroke="#f59e0b"
        />
      ))}
      <span style={{ marginLeft: 4, fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-secondary)' }}>
        {Number(value).toFixed(1)}
      </span>
    </span>
  );
}

/* ── Summary card ───────────────────────────────── */
function SummaryCard({ icon, label, value, sub }) {
  return (
    <div
      className="bmd-card text-center"
      style={{ padding: '1.25rem 1rem', flex: '1 1 160px', minWidth: 0 }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'var(--color-primary-light, #e0f2fe)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 0.6rem',
          color: 'var(--color-primary)',
          fontSize: '1.2rem',
        }}
      >
        {icon}
      </div>
      <div style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--color-secondary)', lineHeight: 1.1 }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{sub}</div>
      )}
      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginTop: 4 }}>{label}</div>
    </div>
  );
}

/* ── Feedback card ──────────────────────────────── */
function FeedbackCard({ feedback }) {
  const patientName = feedback.patient?.patientName || 'Anonymous';
  const rating = Number(feedback.rating) || 0;
  const comment = feedback.feedbackComment || '';

  return (
    <div className="bmd-card" style={{ padding: '1.1rem 1.25rem' }}>
      <div className="d-flex align-items-start gap-3">
        <Avatar
          name={patientName}
          seed={feedback.patient?.patientId != null ? String(feedback.patient.patientId) : undefined}
          role="patient"
          gender={feedback.patient?.gender}
          size={40}
        />

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Name + rating row */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
            <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--color-secondary)' }}>
              {patientName}
            </span>
            <StarRating value={rating} />
          </div>

          {/* Comment */}
          {comment ? (
            <p
              style={{
                margin: 0,
                fontSize: '0.87rem',
                color: 'var(--color-text-secondary)',
                lineHeight: 1.55,
              }}
            >
              {comment}
            </p>
          ) : (
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
              No comment provided.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────── */
export default function DoctorFeedbacks() {
  const { user } = useAuth();
  const doctorId = user?.id;

  const [feedbacks, setFeedbacks] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!doctorId) return;
    let active = true;

    const loadAll = async () => {
      setLoading(true);
      setError('');
      try {
        const [fbRes, perfRes] = await Promise.allSettled([
          feedbackService.getDoctorFeedback(doctorId),
          doctorService.getDoctorPerformance(doctorId),
        ]);

        if (!active) return;

        if (fbRes.status === 'fulfilled') {
          setFeedbacks(Array.isArray(fbRes.value) ? fbRes.value : []);
        } else {
          setError('Failed to load feedbacks.');
        }

        if (perfRes.status === 'fulfilled') {
          setPerformance(perfRes.value);
        }
      } catch {
        if (active) setError('Failed to load feedbacks.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAll();
    return () => { active = false; };
  }, [doctorId]);

  if (loading) return <Loader text="Loading feedbacks..." />;
  if (error) return <ErrorAlert message={error} onRetry={() => window.location.reload()} />;

  const avgRating = performance?.avgRating ?? 0;
  const totalFeedbacks = performance?.totalFeedbacks ?? feedbacks.length;
  const completionRate = performance?.completionRate ?? 0;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>My Feedbacks</h4>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 0, fontSize: '0.95rem' }}>
          Patient ratings and comments for your consultations
        </p>
      </div>

      {/* Summary cards */}
      <div className="d-flex flex-wrap gap-3 mb-4">
        <SummaryCard
          icon={<FiStar />}
          label="Average Rating"
          value={<StarRating value={avgRating} />}
          sub={`${Number(avgRating).toFixed(1)} / 5`}
        />
        <SummaryCard
          icon={<FiMessageSquare />}
          label="Total Feedbacks"
          value={totalFeedbacks}
        />
        <SummaryCard
          icon={<FiUser />}
          label="Completion Rate"
          value={`${Number(completionRate).toFixed(1)}%`}
        />
      </div>

      {/* Feedback list */}
      {feedbacks.length === 0 ? (
        <EmptyState
          icon={<FiMessageSquare size={48} />}
          title="No feedback received yet"
          description="Feedback from patients will appear here after consultations."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {feedbacks.map((fb) => (
            <FeedbackCard key={fb.feedbackId ?? Math.random()} feedback={fb} />
          ))}
        </div>
      )}
    </div>
  );
}
