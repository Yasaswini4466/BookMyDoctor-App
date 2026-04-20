import { useState, useEffect } from 'react';
import { FiStar, FiSearch, FiMessageSquare } from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import Avatar from '../../components/Avatar';
import feedbackService from '../../services/feedbackService';

/* ── Star display ───────────────────────────────── */
function StarRating({ value = 0, max = 5 }) {
  return (
    <span className="d-flex align-items-center gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <FiStar
          key={i}
          size={13}
          fill={i < Math.round(value) ? '#f59e0b' : 'none'}
          stroke="#f59e0b"
        />
      ))}
      <span style={{ marginLeft: 3, fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-secondary)' }}>
        {Number(value).toFixed(1)}
      </span>
    </span>
  );
}

export default function AdminFeedbacks() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('ALL');

  const fetchFeedbacks = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await feedbackService.getAllFeedbacks();
      setFeedbacks(data);
      setFiltered(data);
    } catch {
      setError('Failed to load feedbacks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFeedbacks(); }, []);

  useEffect(() => {
    let result = feedbacks;

    if (ratingFilter !== 'ALL') {
      const r = Number(ratingFilter);
      result = result.filter((f) => Math.round(Number(f.rating)) === r);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (f) =>
          f.patient?.patientName?.toLowerCase().includes(q) ||
          f.doctor?.doctorName?.toLowerCase().includes(q) ||
          f.feedbackComment?.toLowerCase().includes(q)
      );
    }

    setFiltered(result);
  }, [search, ratingFilter, feedbacks]);

  // Summary stats
  const totalFeedbacks = feedbacks.length;
  const avgRating =
    totalFeedbacks > 0
      ? feedbacks.reduce((sum, f) => sum + Number(f.rating || 0), 0) / totalFeedbacks
      : 0;
  const fiveStar = feedbacks.filter((f) => Math.round(Number(f.rating)) === 5).length;

  if (loading) return <Loader text="Loading feedbacks..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchFeedbacks} />;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>Patient Feedbacks</h4>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 0, fontSize: '0.95rem' }}>
          All patient ratings and comments across doctors
        </p>
      </div>

      {/* Summary strip */}
      <div className="d-flex flex-wrap gap-3 mb-4">
        {[
          { label: 'Total Feedbacks', value: totalFeedbacks },
          { label: 'Average Rating', value: `${Number(avgRating).toFixed(1)} / 5` },
          { label: '5-Star Reviews', value: fiveStar },
        ].map((s) => (
          <div
            key={s.label}
            className="bmd-card text-center"
            style={{ flex: '1 1 140px', minWidth: 0, padding: '1rem 0.75rem' }}
          >
            <div style={{ fontWeight: 800, fontSize: '1.35rem', color: 'var(--color-secondary)', lineHeight: 1.1 }}>
              {s.value}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="d-flex flex-wrap gap-3 mb-4 align-items-center">
        {/* Search */}
        <div style={{ maxWidth: 340, flex: '1 1 220px' }}>
          <div className="input-group">
            <span
              className="input-group-text"
              style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}
            >
              <FiSearch size={15} color="var(--color-text-muted)" />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search patient, doctor, comment…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search feedbacks"
            />
          </div>
        </div>

        {/* Rating filter pills */}
        <div className="d-flex gap-2 flex-wrap">
          {['ALL', '5', '4', '3', '2', '1'].map((r) => (
            <button
              key={r}
              onClick={() => setRatingFilter(r)}
              style={{
                padding: '0.3rem 0.85rem',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: ratingFilter === r ? 'none' : '1px solid var(--color-border)',
                background: ratingFilter === r ? 'var(--color-primary)' : '#fff',
                color: ratingFilter === r ? '#fff' : 'var(--color-text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {r === 'ALL' ? 'All' : `${r} ★`}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FiMessageSquare size={48} />}
          title="No feedbacks found"
          description={
            search || ratingFilter !== 'ALL'
              ? 'Try adjusting your search or filter.'
              : 'No patient feedback submitted yet.'
          }
        />
      ) : (
        <div className="bmd-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="bmd-table" style={{ margin: 0 }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Rating</th>
                  <th>Comment</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((fb, idx) => (
                  <tr key={fb.feedbackId ?? idx}>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>{idx + 1}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={fb.patient?.patientName || 'P'} seed={fb.patient?.patientId != null ? String(fb.patient.patientId) : undefined} role="patient" gender={fb.patient?.gender} size={32} />
                        <div>
                          <span style={{ fontWeight: 600 }}>
                            {fb.patient?.patientName || '—'}
                          </span>
                          {fb.patient?.email && (
                            <div style={{ fontSize: '0.77rem', color: 'var(--color-text-muted)' }}>
                              {fb.patient.email}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={fb.doctor?.doctorName || 'D'} seed={fb.doctor?.doctorId != null ? String(fb.doctor.doctorId) : undefined} role="doctor" size={32} />
                        <div>
                          <span style={{ fontWeight: 600 }}>
                            {fb.doctor?.doctorName || '—'}
                          </span>
                          {fb.doctor?.speciality && (
                            <div style={{ fontSize: '0.77rem', color: 'var(--color-text-muted)' }}>
                              {fb.doctor.speciality}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <StarRating value={Number(fb.rating) || 0} />
                    </td>
                    <td style={{ maxWidth: 320 }}>
                      {fb.feedbackComment ? (
                        <span style={{ fontSize: '0.87rem', color: 'var(--color-text-secondary)' }}>
                          {fb.feedbackComment}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                          No comment
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
