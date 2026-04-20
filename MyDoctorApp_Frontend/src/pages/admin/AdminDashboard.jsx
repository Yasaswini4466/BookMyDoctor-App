import { useState, useEffect } from 'react';
import {
  FiUsers, FiUserCheck, FiCalendar, FiActivity, FiClock, FiCheckCircle,
  FiXCircle, FiMessageSquare, FiAlertTriangle, FiPlusCircle, FiFilter, FiBarChart2,
  FiAward, FiTrendingUp,
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import WidgetCard from '../../components/WidgetCard';
import SkeletonCards from '../../components/SkeletonCards';
import ErrorAlert from '../../components/ErrorAlert';
import adminService from '../../services/adminService';

/* â”€â”€ SVG Pie Chart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function PieChart({ slices, size = 200 }) {
  const r = size / 2 - 10;
  const cx = size / 2;
  const cy = size / 2;
  const total = slices.reduce((s, sl) => s + sl.value, 0);
  let startAngle = -Math.PI / 2;
  const paths = slices.filter(sl => sl.value > 0).map(sl => {
    const angle = (sl.value / total) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(startAngle + angle);
    const y2 = cy + r * Math.sin(startAngle + angle);
    const d = `M ${cx},${cy} L ${x1.toFixed(2)},${y1.toFixed(2)} A ${r},${r} 0 ${angle > Math.PI ? 1 : 0},1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
    startAngle += angle;
    return { ...sl, d };
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {total === 0 ? <circle cx={cx} cy={cy} r={r} fill="#e5e7eb" /> : paths.map((p, i) => <path key={i} d={p.d} fill={p.color} stroke="#fff" strokeWidth={2} />)}
      <circle cx={cx} cy={cy} r={r * 0.55} fill="#fff" />
      <text x={cx} y={cy - 7} textAnchor="middle" fontSize="10" fill="#64748b">Total</text>
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize="18" fontWeight="700" fill="#0F172A">{total}</text>
    </svg>
  );
}

/* â”€â”€ SVG Group Bar Chart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function GroupBarChart({ appts = [], patients = [] }) {
  const len = Math.max(appts.length, patients.length, 1);
  const labels = appts.length ? appts.map(d => d.label) : patients.map(d => d.label);
  const maxVal = Math.max(...appts.map(d => d.count), ...patients.map(d => d.count), 1);
  const barH = 100;
  return (
    <div>
      <div className="d-flex gap-3 mb-2">
        <span className="d-flex align-items-center gap-1" style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
          <span style={{ width: 10, height: 10, background: 'var(--color-primary)', display: 'inline-block', borderRadius: 2 }} /> Appointments
        </span>
        <span className="d-flex align-items-center gap-1" style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
          <span style={{ width: 10, height: 10, background: '#3b82f6', display: 'inline-block', borderRadius: 2 }} /> Patients
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: barH + 20 }}>
        {labels.map((label, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <div className="d-flex align-items-flex-end gap-1" style={{ height: barH, alignItems: 'flex-end' }}>
              <div style={{ width: 10, background: 'var(--color-primary)', borderRadius: '2px 2px 0 0', height: `${Math.max(Math.round(((appts[i]?.count ?? 0) / maxVal) * barH), (appts[i]?.count ?? 0) > 0 ? 2 : 0)}px`, transition: 'height 0.4s' }} />
              <div style={{ width: 10, background: '#3b82f6', borderRadius: '2px 2px 0 0', height: `${Math.max(Math.round(((patients[i]?.count ?? 0) / maxVal) * barH), (patients[i]?.count ?? 0) > 0 ? 2 : 0)}px`, transition: 'height 0.4s' }} />
            </div>
            <span style={{ fontSize: '0.58rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%', textAlign: 'center' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats]         = useState(null);
  const [growth, setGrowth]       = useState(null);
  const [insights, setInsights]   = useState(null);
  const [alerts, setAlerts]       = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, growthRes, insightsRes, alertsRes] = await Promise.allSettled([
        adminService.getDashboardStats(),
        adminService.getMonthlyGrowth(),
        adminService.getInsights(),
        adminService.getAlerts(),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value);
      else { setError('Failed to load dashboard stats.'); return; }
      if (growthRes.status === 'fulfilled')   setGrowth(growthRes.value);
      if (insightsRes.status === 'fulfilled') setInsights(insightsRes.value);
      if (alertsRes.status === 'fulfilled')   setAlerts(alertsRes.value);
    } catch {
      setError('Failed to load dashboard stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return <SkeletonCards count={8} />;
  if (error)   return <ErrorAlert message={error} onRetry={fetchData} />;

  const apptSlices = [
    { label: 'Pending',   value: stats?.pendingAppointments   ?? 0, color: '#eab308' },
    { label: 'Approved',  value: stats?.approvedAppointments  ?? 0, color: '#3b82f6' },
    { label: 'Completed', value: stats?.completedAppointments ?? 0, color: '#22c55e' },
    { label: 'Cancelled', value: stats?.cancelledAppointments ?? 0, color: '#94a3b8' },
    { label: 'Rejected',  value: stats?.rejectedAppointments  ?? 0, color: '#ef4444' },
    { label: 'Missed',    value: stats?.missedAppointments    ?? 0, color: '#f97316' },
  ];

  const hasAlerts = alerts && (
    alerts.pendingOverThreshold || alerts.missedThisWeek > 0 ||
    alerts.highCancellationRate || alerts.doctorsWithNoAvailability > 0
  );

  return (
    <div className="animate-fade-in">

      {/* â”€â”€ System alerts â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {hasAlerts && (
        <div className="mb-4 d-flex flex-column gap-2">
          {alerts.pendingOverThreshold && (
            <div className="d-flex align-items-center gap-2 p-3" style={{ background: '#fef3c7', border: '1px solid #fde047', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', color: '#92400e', fontWeight: 600 }}>
              <FiAlertTriangle size={16} /> {alerts.count ?? ''} pending appointments need action
            </div>
          )}
          {(alerts.missedThisWeek ?? 0) > 0 && (
            <div className="d-flex align-items-center gap-2 p-3" style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', color: '#9a3412', fontWeight: 600 }}>
              <FiAlertTriangle size={16} /> {alerts.missedThisWeek} appointments were missed this week
            </div>
          )}
          {alerts.highCancellationRate && (
            <div className="d-flex align-items-center gap-2 p-3" style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', color: '#991b1b', fontWeight: 600 }}>
              <FiAlertTriangle size={16} /> High cancellation rate detected this week
            </div>
          )}
          {(alerts.doctorsWithNoAvailability ?? 0) > 0 && (
            <div className="d-flex align-items-center gap-2 p-3" style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', color: '#1e40af', fontWeight: 600 }}>
              <FiAlertTriangle size={16} /> {alerts.doctorsWithNoAvailability} doctors have no availability set
            </div>
          )}
        </div>
      )}

      <h4 className="mb-3" style={{ fontWeight: 800 }}>Admin Dashboard</h4>

      {/* â”€â”€ Primary stats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="row g-3 mb-3 stagger-children">
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiUserCheck />} iconClass="primary" value={stats?.totalDoctors ?? 0} label="Total Doctors" tooltip="All registered doctors on the platform" />
        </div>
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiUsers />} iconClass="accent" value={stats?.totalPatients ?? 0} label="Total Patients" tooltip="All registered patients on the platform" />
        </div>
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiCalendar />} iconClass="blue" value={stats?.totalAppointments ?? 0} label="Total Appointments" tooltip="All appointments ever booked" />
        </div>
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiMessageSquare />} iconClass="orange" value={stats?.totalFeedbacks ?? 0} label="Total Feedbacks" tooltip="Patient feedback & ratings submitted" />
        </div>
      </div>

      {/* â”€â”€ Appointment breakdown â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <h6 className="mb-3" style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>Appointment Breakdown</h6>
      <div className="row g-3 mb-4 stagger-children">
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiClock />} iconClass="orange" value={stats?.pendingAppointments ?? 0} label="Pending" tooltip="Appointments waiting for doctor approval" />
        </div>
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiActivity />} iconClass="blue" value={stats?.approvedAppointments ?? 0} label="Approved" tooltip="Upcoming appointments confirmed by doctor" />
        </div>
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiCheckCircle />} iconClass="accent" value={stats?.completedAppointments ?? 0} label="Completed" tooltip="Appointments that were successfully completed" />
        </div>
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiXCircle />} iconClass="red" value={(stats?.cancelledAppointments ?? 0) + (stats?.rejectedAppointments ?? 0)} label="Cancelled / Rejected" tooltip="Appointments cancelled by patient or rejected by doctor" />
        </div>
        <div className="col-sm-6 col-lg-3 animate-slide-up">
          <WidgetCard icon={<FiAlertTriangle />} iconClass="orange" value={stats?.missedAppointments ?? 0} label="Missed" tooltip="Approved appointments where patient did not show up" />
        </div>
      </div>

      {/* â”€â”€ Pie chart + Monthly growth chart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="row g-3 mb-3">
        <div className="col-lg-5">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Appointment Status</h6>
            <div className="d-flex flex-column align-items-center">
              <PieChart slices={apptSlices} size={200} />
              <div className="d-flex flex-wrap gap-3 mt-3 justify-content-center">
                {apptSlices.filter(s => s.value > 0).map(sl => (
                  <span key={sl.label} style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ color: sl.color, fontSize: '1.2em', lineHeight: 1 }}>&#9679;</span>
                    <span style={{ color: 'var(--color-text-secondary)' }}>{sl.label}:</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>{sl.value}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Monthly Growth (last 6 months)</h6>
            {growth ? (
              <GroupBarChart appts={growth.appointments || []} patients={growth.patients || []} />
            ) : (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '2rem 0' }}>No growth data available</div>
            )}
          </div>
        </div>
      </div>

      {/* â”€â”€ Insights + Quick Actions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Insights</h6>
            {insights ? (
              <div className="row g-3">
                <div className="col-sm-6">
                  <div className="p-3" style={{ background: '#eff6ff', borderRadius: 'var(--radius-md)' }}>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <FiAward size={16} color="#3b82f6" />
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Top Doctor</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--color-secondary)', marginBottom: 2 }}>{insights.topDoctor?.name || '—'}</div>
                    <div style={{ fontSize: '0.78rem', color: '#3b82f6' }}>{insights.topDoctor?.count ?? 0} appointments</div>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="p-3" style={{ background: '#f0fdfa', borderRadius: 'var(--radius-md)' }}>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <FiTrendingUp size={16} color="#0EA5A4" />
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0EA5A4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Most Booked Specialty</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--color-secondary)', marginBottom: 2 }}>{insights.mostBookedSpecialty?.name || '—'}</div>
                    <div style={{ fontSize: '0.78rem', color: '#0EA5A4' }}>{insights.mostBookedSpecialty?.count ?? 0} appointments</div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '1.5rem 0' }}>No insights available</div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Quick Actions</h6>
            <div className="d-flex flex-column gap-2">
              <button
                className="btn btn-primary-bmd btn-ripple d-flex align-items-center gap-2"
                style={{ fontWeight: 600 }}
                onClick={() => navigate('/admin/doctors')}
              >
                <FiPlusCircle size={16} /> Add Doctor
              </button>
              <button
                className="btn btn-outline-bmd d-flex align-items-center gap-2"
                style={{ fontWeight: 600 }}
                onClick={() => navigate('/admin/appointments')}
              >
                <FiFilter size={16} /> View Pending Appointments
              </button>
              <button
                className="btn btn-outline-bmd d-flex align-items-center gap-2"
                style={{ fontWeight: 600 }}
                onClick={() => navigate('/admin/reports')}
              >
                <FiBarChart2 size={16} /> View Reports
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
