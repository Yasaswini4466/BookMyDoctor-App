import { useState, useEffect } from 'react';
import {
  FiCalendar, FiClock, FiCheckCircle, FiXCircle, FiList,
  FiAlertTriangle, FiStar, FiAward, FiTrendingUp, FiUsers,
} from 'react-icons/fi';
import WidgetCard from '../../components/WidgetCard';
import SkeletonCards from '../../components/SkeletonCards';
import ErrorAlert from '../../components/ErrorAlert';
import StatusBadge from '../../components/StatusBadge';
import Avatar from '../../components/Avatar';
import appointmentService from '../../services/appointmentService';
import doctorService from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

/* â”€â”€ SVG bar chart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function BarChart({ data, color = 'var(--color-primary)' }) {
  if (!data?.length) return (
    <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>No trend data</div>
  );
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 120, padding: '0 2px' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <div style={{ width: '100%', background: color, borderRadius: '3px 3px 0 0', height: `${Math.max(Math.round((d.count / max) * 92), d.count > 0 ? 3 : 0)}px`, transition: 'height 0.4s' }} />
          <span style={{ fontSize: '0.6rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%', textAlign: 'center' }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* â”€â”€ Star rating display â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function StarRating({ value = 0, max = 5 }) {
  return (
    <span className="d-flex gap-1 align-items-center">
      {Array.from({ length: max }).map((_, i) => (
        <FiStar key={i} size={14} fill={i < Math.round(value) ? '#f59e0b' : 'none'} stroke="#f59e0b" />
      ))}
      <span style={{ marginLeft: 4, fontWeight: 700, fontSize: '0.88rem', color: 'var(--color-secondary)' }}>{Number(value).toFixed(1)}</span>
    </span>
  );
}

export default function DoctorDashboard() {
  const { user } = useAuth();

  const [stats, setStats]             = useState(null);
  const [uniquePatients, setUniquePatients] = useState(0);
  const [todayApts, setTodayApts]     = useState([]);
  const [pendingReqs, setPendingReqs] = useState([]);
  const [weeklyTrend, setWeeklyTrend] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, todayRes, pendingRes, trendRes, perfRes, allAptsRes] = await Promise.allSettled([
        appointmentService.getDoctorStats(user?.id),
        appointmentService.getDoctorToday(),
        appointmentService.getDoctorPendingRequests(),
        appointmentService.getDoctorWeeklyTrend(),
        doctorService.getDoctorPerformance(user?.id),
        appointmentService.getDoctorAppointments(),
      ]);

      // Unique patients from all appointments
      const allApts = allAptsRes.status === 'fulfilled' ? allAptsRes.value : [];
      const uniqueSet = new Set(allApts.map(a => a.patientId || a.patient?.patientId || a.patientName).filter(Boolean));
      setUniquePatients(uniqueSet.size);

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value);
      } else {
        const apts = allApts.length ? allApts : await appointmentService.getDoctorAppointments().catch(() => []);
        const today = new Date().toDateString();
        setStats({
          total: apts.length,
          pending:   apts.filter(a => a.appointmentStatus === 'PENDING').length,
          approved:  apts.filter(a => a.appointmentStatus === 'APPROVED').length,
          completed: apts.filter(a => a.appointmentStatus === 'COMPLETED').length,
          cancelled: apts.filter(a => a.appointmentStatus === 'CANCELLED').length,
          missed:    apts.filter(a => a.appointmentStatus === 'MISSED').length,
          today:     apts.filter(a => new Date(a.appointmentDate).toDateString() === today).length,
        });
      }

      setTodayApts(todayRes.status === 'fulfilled' ? todayRes.value : []);
      setPendingReqs(pendingRes.status === 'fulfilled' ? pendingRes.value : []);
      setWeeklyTrend(trendRes.status === 'fulfilled' ? trendRes.value : []);
      setPerformance(perfRes.status === 'fulfilled' ? perfRes.value : null);
    } catch {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAction = async (id, action) => {
    setActionLoading(id + action);
    try {
      await appointmentService.updateAppointmentStatus(id, action, action);
      toast.success(`Appointment ${action.toLowerCase()}.`);
      fetchData();
    } catch {
      toast.error('Failed to update appointment.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatTime = (t) => {
    if (!t) return '—';
    const [h, m] = t.split(':');
    const hour = parseInt(h, 10);
    return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
  };

  if (loading) return <SkeletonCards count={6} />;
  if (error)   return <ErrorAlert message={error} onRetry={fetchData} />;

  const missed = performance?.missedAppointments ?? stats?.missed ?? 0;

  return (
    <div className="animate-fade-in">

      {/* â”€â”€ Missed alert â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {missed > 0 && (
        <div className="d-flex align-items-center gap-3 mb-4 p-3" style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 'var(--radius-md)' }}>
          <FiAlertTriangle size={18} color="#ea580c" style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: 600, color: '#9a3412', fontSize: '0.9rem' }}>
            You missed {missed} appointment{missed > 1 ? 's' : ''} this week. Please review your schedule.
          </span>
        </div>
      )}

      <h4 className="mb-3" style={{ fontWeight: 800 }}>Dashboard Overview</h4>

      {/* â”€â”€ Stat widgets â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="row g-3 mb-4 stagger-children">
        <div className="col-sm-6 col-lg-4 animate-slide-up">
          <WidgetCard icon={<FiUsers />} iconClass="accent" value={uniquePatients} label="Total Patients" tooltip="Unique patients you have treated" />
        </div>
        <div className="col-sm-6 col-lg-4 animate-slide-up">
          <WidgetCard icon={<FiList />} iconClass="blue" value={stats?.total ?? 0} label="Total Appointments" tooltip="All appointments assigned to you" />
        </div>
        {stats?.today != null && (
          <div className="col-sm-6 col-lg-4 animate-slide-up">
            <WidgetCard icon={<FiCalendar />} iconClass="primary" value={stats.today} label="Today's Appointments" tooltip="Scheduled for today" />
          </div>
        )}
        <div className="col-sm-6 col-lg-4 animate-slide-up">
          <WidgetCard icon={<FiClock />} iconClass="orange" value={stats?.pending ?? 0} label="Pending Requests" tooltip="Awaiting your approval" />
        </div>
        <div className="col-sm-6 col-lg-4 animate-slide-up">
          <WidgetCard icon={<FiCheckCircle />} iconClass="accent" value={stats?.approved ?? 0} label="Approved" tooltip="Confirmed, not yet attended" />
        </div>
        <div className="col-sm-6 col-lg-4 animate-slide-up">
          <WidgetCard icon={<FiCheckCircle />} iconClass="primary" value={stats?.completed ?? 0} label="Completed" tooltip="Successfully completed" />
        </div>
        <div className="col-sm-6 col-lg-4 animate-slide-up">
          <WidgetCard icon={<FiXCircle />} iconClass="red" value={stats?.cancelled ?? 0} label="Cancelled" tooltip="Cancelled appointments" />
        </div>
        {(stats?.missed ?? 0) > 0 && (
          <div className="col-sm-6 col-lg-4 animate-slide-up">
            <WidgetCard icon={<FiAlertTriangle />} iconClass="orange" value={stats.missed} label="Missed" tooltip="Patient did not attend" />
          </div>
        )}
      </div>

      {/* â”€â”€ Today's Schedule + Pending Requests â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="row g-3 mb-3">
        <div className="col-lg-6">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Today&apos;s Schedule</h6>
            {todayApts.length === 0 ? (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '1.5rem 0' }}>
                <FiCalendar size={28} style={{ opacity: 0.3, marginBottom: 6 }} /><br />No appointments today
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {todayApts.map((a, i) => (
                  <div key={a.appointmentId || i} className="d-flex align-items-center justify-content-between gap-2 p-2" style={{ border: '1px solid var(--color-border-light)', borderRadius: 'var(--radius-md)' }}>
                    <div className="d-flex align-items-center gap-2">
                      <Avatar name={a.patientName || a.patient?.patientName || 'P'} seed={(a.patient?.patientId ?? a.patientId) != null ? String(a.patient?.patientId ?? a.patientId) : undefined} role="patient" gender={a.patient?.gender} size={34} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{a.patientName || a.patient?.patientName || '—'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{formatTime(a.appointmentTime)}</div>
                      </div>
                    </div>
                    <StatusBadge status={(a.appointmentStatus || a.status || '').toLowerCase()} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Pending Requests</h6>
            {pendingReqs.length === 0 ? (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '1.5rem 0' }}>
                <FiClock size={28} style={{ opacity: 0.3, marginBottom: 6 }} /><br />No pending requests
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {pendingReqs.map((a, i) => {
                  const id = a.appointmentId || a.id;
                    return (
                    <div key={id || i} className="d-flex align-items-center justify-content-between gap-2 p-2" style={{ border: '1px solid var(--color-border-light)', borderRadius: 'var(--radius-md)' }}>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={a.patientName || a.patient?.patientName || 'P'} seed={(a.patient?.patientId ?? a.patientId) != null ? String(a.patient?.patientId ?? a.patientId) : undefined} role="patient" gender={a.patient?.gender} size={34} />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{a.patientName || a.patient?.patientName || '—'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{a.appointmentDate || a.date || '—'}</div>
                        </div>
                      </div>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm"
                          style={{ background: '#16a34a', color: '#fff', border: 'none', fontWeight: 600, padding: '0.2rem 0.6rem', fontSize: '0.78rem' }}
                          disabled={!!actionLoading}
                          onClick={() => handleAction(id, 'APPROVED')}
                        >
                          {actionLoading === id + 'APPROVED' ? '...' : 'Approve'}
                        </button>
                        <button
                          className="btn btn-sm"
                          style={{ background: '#dc2626', color: '#fff', border: 'none', fontWeight: 600, padding: '0.2rem 0.6rem', fontSize: '0.78rem' }}
                          disabled={!!actionLoading}
                          onClick={() => handleAction(id, 'REJECTED')}
                        >
                          {actionLoading === id + 'REJECTED' ? '...' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* â”€â”€ Weekly trend + Performance metrics â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Weekly Trend</h6>
            <BarChart data={weeklyTrend} color="var(--color-primary)" />
          </div>
        </div>

        <div className="col-lg-5">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Performance Metrics</h6>
            {performance ? (
              <div className="d-flex flex-column gap-3">
                <div className="d-flex align-items-center justify-content-between">
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Avg Rating</span>
                  <StarRating value={performance.avgRating ?? 0} />
                </div>
                <div className="d-flex align-items-center justify-content-between">
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Total Feedbacks</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>{performance.totalFeedbacks ?? 0}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between">
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Completion Rate</span>
                  <span style={{ fontWeight: 700, color: '#16a34a' }}>{performance.completionRate != null ? `${Number(performance.completionRate).toFixed(1)}%` : '—'}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between">
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Missed</span>
                  <span style={{ fontWeight: 700, color: missed > 0 ? '#ea580c' : 'var(--color-secondary)' }}>{performance.missedAppointments ?? 0}</span>
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '1rem 0' }}>No performance data</div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
