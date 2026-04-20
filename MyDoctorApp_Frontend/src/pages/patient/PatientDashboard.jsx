import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiCalendar, FiCheckCircle, FiClock, FiXCircle, FiSlash,
  FiList, FiUsers, FiMessageSquare, FiTrendingUp, FiStar,
} from 'react-icons/fi';
import SkeletonCards from '../../components/SkeletonCards';
import ErrorAlert from '../../components/ErrorAlert';
import StatusBadge from '../../components/StatusBadge';
import Avatar from '../../components/Avatar';
import appointmentService from '../../services/appointmentService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const STATS_CONFIG = [
  { key: 'total',     label: 'Total',     icon: FiList,        color: '#3b82f6', bg: '#eff6ff', tooltip: 'All appointments booked' },
  { key: 'pending',   label: 'Pending',   icon: FiClock,       color: '#f59e0b', bg: '#fffbeb', tooltip: 'Awaiting doctor approval' },
  { key: 'approved',  label: 'Approved',  icon: FiCheckCircle, color: '#10b981', bg: '#ecfdf5', tooltip: 'Confirmed, not yet attended' },
  { key: 'completed', label: 'Completed', icon: FiCalendar,    color: '#0EA5A4', bg: '#f0fdfa', tooltip: 'Successfully attended' },
  { key: 'cancelled', label: 'Cancelled', icon: FiXCircle,     color: '#ef4444', bg: '#fef2f2', tooltip: 'Cancelled appointments' },
  { key: 'rejected',  label: 'Rejected',  icon: FiSlash,       color: '#6b7280', bg: '#f9fafb', tooltip: 'Declined by doctor' },
];

/* â”€â”€ inline SVG bar chart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function BarChart({ data, color = 'var(--color-primary)' }) {
  if (!data?.length) return (
    <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
      No history data
    </div>
  );
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 120, padding: '0 2px' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <div style={{
            width: '100%', background: color, borderRadius: '3px 3px 0 0',
            height: `${Math.max(Math.round((d.count / max) * 92), d.count > 0 ? 3 : 0)}px`,
            transition: 'height 0.4s ease',
          }} />
          <span style={{ fontSize: '0.58rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%', textAlign: 'center' }}>
            {d.label}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Animated stat card ────────────────────────────────── */
function StatCard({ label, Icon, color, bg, tooltip, value }) {
  const [count, setCount] = useState(0);
  const rafRef = useRef(null);
  const isZero = !value || value === 0;

  useEffect(() => {
    const target = value ?? 0;
    if (target <= 0) { setCount(0); return; }
    const startTime = performance.now();
    const animate = (now) => {
      const p = Math.min((now - startTime) / 800, 1);
      setCount(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value]);

  return (
    <div className="bmd-card text-center" style={{ padding: '1.25rem 0.75rem' }} data-tooltip={tooltip}>
      <div style={{ width: 48, height: 48, borderRadius: '50%', background: bg, color, opacity: isZero ? 0.45 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem', transition: 'opacity 0.3s' }}>
        <Icon size={22} />
      </div>
      <div style={{ fontWeight: 800, fontSize: '1.75rem', lineHeight: 1, color: isZero ? 'var(--color-text-muted)' : 'var(--color-secondary)', marginBottom: '0.35rem', transition: 'color 0.3s' }}>
        {count}
      </div>
      <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>{label}</div>
    </div>
  );
}

export default function PatientDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats]               = useState(null);
  const [upcoming, setUpcoming]         = useState(undefined); // undefined = loading, null = none
  const [historyChart, setHistoryChart] = useState([]);
  const [recentDoctors, setRecentDoctors] = useState([]);
  const [pendingFeedback, setPendingFeedback] = useState([]);
  const [monthlySummary, setMonthlySummary]   = useState(null);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, upcomingData, chartData, doctorsData, feedbackData, summaryData] = await Promise.allSettled([
        appointmentService.getPatientStats(),
        appointmentService.getUpcomingAppointment(),
        appointmentService.getHistoryChart(),
        appointmentService.getRecentDoctors(),
        appointmentService.getPendingFeedback(),
        appointmentService.getMonthlySummary(),
      ]);

      if (statsData.status === 'fulfilled') {
        setStats(statsData.value);
      } else {
        // fallback
        const apts = await appointmentService.getMyAppointments().catch(() => []);
        const c = (s) => apts.filter(a => (a.status || '').toLowerCase() === s).length;
        setStats({ total: apts.length, pending: c('pending'), approved: c('approved'), completed: c('completed'), cancelled: c('cancelled'), rejected: c('rejected') });
      }

      setUpcoming(upcomingData.status === 'fulfilled' ? upcomingData.value : null);
      setHistoryChart(chartData.status === 'fulfilled' ? chartData.value : []);
      setRecentDoctors(doctorsData.status === 'fulfilled' ? doctorsData.value?.slice(0, 3) : []);
      setPendingFeedback(feedbackData.status === 'fulfilled' ? feedbackData.value : []);
      setMonthlySummary(summaryData.status === 'fulfilled' ? summaryData.value : null);
    } catch {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCancel = async (id) => {
    setCancellingId(id);
    try {
      await appointmentService.cancelAppointment(id);
      toast.success('Appointment cancelled.');
      fetchData();
    } catch {
      toast.error('Failed to cancel appointment.');
    } finally {
      setCancellingId(null);
    }
  };

  const displayName = user?.userName || 'there';

  if (loading) return <SkeletonCards count={6} />;
  if (error)   return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <div className="animate-fade-in">

      {/* ── Pending feedback banner ──────────────────────────── */}
      {pendingFeedback.length > 0 && (
        <div className="d-flex align-items-start gap-3 mb-4 p-3" style={{ background: '#fefce8', border: '1px solid #fde047', borderRadius: 'var(--radius-md)' }}>
          <FiMessageSquare size={18} style={{ color: '#a16207', flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <span style={{ fontWeight: 600, color: '#854d0e', fontSize: '0.9rem' }}>
              You have {pendingFeedback.length} appointment{pendingFeedback.length > 1 ? 's' : ''} awaiting your feedback
            </span>
            <div className="d-flex flex-wrap gap-2 mt-2">
              {pendingFeedback.map((item) => (
                <button
                  key={item.appointmentId}
                  className="btn btn-sm"
                  style={{ background: '#a16207', color: '#fff', fontWeight: 600, border: 'none', fontSize: '0.8rem' }}
                  onClick={() => navigate('/patient/feedback', { state: { appointmentId: item.appointmentId, doctorName: item.doctorName } })}
                >
                  Give Feedback — {item.doctorName || 'Dr.'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* â”€â”€ Welcome header + stat cards â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>Welcome, {displayName}!</h4>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 0, fontSize: '0.95rem' }}>
          Here&apos;s your appointment overview
        </p>
      </div>

      <div className="row g-3 mb-4 stagger-children">
        {STATS_CONFIG.map(({ key, label, icon: Icon, color, bg, tooltip }) => (
          <div className="col-6 col-md-4 col-lg-2 animate-slide-up" key={key}>
            <StatCard
              label={label}
              Icon={Icon}
              color={color}
              bg={bg}
              tooltip={tooltip}
              value={stats?.[key] ?? 0}
            />
          </div>
        ))}
      </div>

      {/* â”€â”€ Upcoming + Monthly Summary â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="row g-3 mb-3">
        {/* Upcoming appointment */}
        <div className="col-lg-7">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Upcoming Appointment</h6>
            {upcoming === null ? (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', padding: '1rem 0', textAlign: 'center' }}>
                <FiCalendar size={32} style={{ marginBottom: 8, opacity: 0.4 }} /><br />
                No upcoming appointments
              </div>
            ) : upcoming === undefined ? (
              <div style={{ height: 60, background: 'var(--color-border-light)', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />
            ) : (
              <div>
                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                  <div className="d-flex align-items-center gap-3">
                  <Avatar name={upcoming.doctorName || 'D'} seed={upcoming.doctorId != null ? String(upcoming.doctorId) : undefined} role="doctor" size={44} />
                  <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 2 }}>{upcoming.doctorName || '—'}</div>
                  <div style={{ fontSize: '0.83rem', color: 'var(--color-text-secondary)' }}>
                    {upcoming.date ? new Date(upcoming.date).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                    </div>
                  </div>
                  </div>
                  <StatusBadge status={upcoming.status} />
                </div>
                {(upcoming.status === 'pending' || upcoming.status === 'approved') && (
                  <button
                    className="btn btn-outline-danger btn-sm"
                    disabled={cancellingId === upcoming.id}
                    onClick={() => handleCancel(upcoming.id)}
                  >
                    {cancellingId === upcoming.id ? 'Cancelling...' : 'Cancel Appointment'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Monthly summary */}
        <div className="col-lg-5">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Monthly Summary</h6>
            {monthlySummary ? (
              <div className="d-flex flex-column gap-3">
                <div className="d-flex align-items-center gap-3 p-3" style={{ background: '#eff6ff', borderRadius: 'var(--radius-md)' }}>
                  <FiTrendingUp size={22} color="#3b82f6" />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#3b82f6', fontWeight: 600 }}>VISITS THIS MONTH</div>
                    <div style={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--color-secondary)' }}>{monthlySummary.visitsThisMonth ?? 0}</div>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3 p-3" style={{ background: '#f0fdfa', borderRadius: 'var(--radius-md)' }}>
                  <FiStar size={22} color="#0EA5A4" />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#0EA5A4', fontWeight: 600 }}>FAVOURITE SPECIALTY</div>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-secondary)' }}>{monthlySummary.favouriteSpeciality || '—'}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '1rem 0' }}>No summary available</div>
            )}
          </div>
        </div>
      </div>

      {/* â”€â”€ History Chart + Recent Doctors â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="row g-3 mb-3">
        <div className="col-lg-8">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Appointment History</h6>
            <BarChart data={historyChart} color="var(--color-primary)" />
          </div>
        </div>

        <div className="col-lg-4">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Recent Doctors</h6>
            {recentDoctors.length === 0 ? (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>No recent doctors</div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {recentDoctors.map((doc) => (
                  <div key={doc.doctorId} className="d-flex align-items-center justify-content-between gap-2 p-2" style={{ border: '1px solid var(--color-border-light)', borderRadius: 'var(--radius-md)' }}>
                    <div className="d-flex align-items-center gap-2">
                      <Avatar name={doc.doctorName} seed={doc.doctorId != null ? String(doc.doctorId) : undefined} role="doctor" size={36} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{doc.doctorName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{doc.speciality || '—'}</div>
                      </div>
                    </div>
                    <button
                      className="btn btn-sm btn-primary-bmd"
                      style={{ whiteSpace: 'nowrap', fontWeight: 600, fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}
                      onClick={() => navigate('/patient/book-appointment', { state: { doctorId: doc.doctorId, doctorName: doc.doctorName } })}
                    >
                      Book Again
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* â”€â”€ CTA buttons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="d-flex gap-3 flex-wrap mt-2">
        <button
          className="btn btn-primary-bmd btn-ripple d-flex align-items-center gap-2"
          style={{ fontWeight: 600, padding: '0.6rem 1.5rem' }}
          onClick={() => navigate('/patient/book-appointment')}
        >
          <FiCalendar size={16} /> Book Appointment
        </button>
        <button
          className="btn btn-outline-bmd d-flex align-items-center gap-2"
          style={{ fontWeight: 600, padding: '0.6rem 1.5rem' }}
          onClick={() => navigate('/patient/doctors')}
        >
          <FiUsers size={16} /> Browse Doctors
        </button>
      </div>
    </div>
  );
}
