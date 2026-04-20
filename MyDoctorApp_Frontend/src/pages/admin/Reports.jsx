import { useState, useEffect } from 'react';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import adminService from '../../services/adminService';

/* ─── SVG Pie Chart (no external library) ─────────────────────── */
function PieChart({ slices, size = 200 }) {
  const r = size / 2 - 10;
  const cx = size / 2;
  const cy = size / 2;
  const total = slices.reduce((s, sl) => s + sl.value, 0);

  let startAngle = -Math.PI / 2; // start from top
  const paths = slices
    .filter((sl) => sl.value > 0)
    .map((sl) => {
      const angle = (sl.value / total) * 2 * Math.PI;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(startAngle + angle);
      const y2 = cy + r * Math.sin(startAngle + angle);
      const largeArc = angle > Math.PI ? 1 : 0;
      const d = `M ${cx},${cy} L ${x1.toFixed(2)},${y1.toFixed(2)} A ${r},${r} 0 ${largeArc},1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
      startAngle += angle;
      return { ...sl, d };
    });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {total === 0 ? (
        <circle cx={cx} cy={cy} r={r} fill="#e5e7eb" />
      ) : (
        paths.map((p, i) => <path key={i} d={p.d} fill={p.color} stroke="#fff" strokeWidth={2} />)
      )}
      {/* Donut hole */}
      <circle cx={cx} cy={cy} r={r * 0.55} fill="#fff" />
      <text x={cx} y={cy - 8} textAnchor="middle" fontSize="11" fill="#64748b" fontFamily="Inter,sans-serif">Total</text>
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize="20" fontWeight="700" fill="#0F172A" fontFamily="Inter,sans-serif">{total}</text>
    </svg>
  );
}

/* ─── Component ────────────────────────────────────────────────── */
export default function Reports() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getReports();
      setStats(data);
    } catch {
      setError('Failed to load reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  if (loading) return <Loader text="Loading reports..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchReports} />;

  const apptSlices = [
    { label: 'Pending',   value: stats?.pendingAppointments   ?? 0, color: '#eab308' },
    { label: 'Approved',  value: stats?.approvedAppointments  ?? 0, color: '#3b82f6' },
    { label: 'Completed', value: stats?.completedAppointments ?? 0, color: '#22c55e' },
    { label: 'Cancelled', value: stats?.cancelledAppointments ?? 0, color: '#94a3b8' },
    { label: 'Rejected',  value: stats?.rejectedAppointments  ?? 0, color: '#ef4444' },
  ];

  const summaryRows = [
    { label: 'Total Doctors',      value: stats?.totalDoctors         ?? 0 },
    { label: 'Total Patients',     value: stats?.totalPatients        ?? 0 },
    { label: 'Total Appointments', value: stats?.totalAppointments    ?? 0 },
    { label: 'Pending',            value: stats?.pendingAppointments  ?? 0 },
    { label: 'Approved',           value: stats?.approvedAppointments ?? 0 },
    { label: 'Completed',          value: stats?.completedAppointments?? 0 },
    { label: 'Cancelled',          value: stats?.cancelledAppointments?? 0 },
    { label: 'Rejected',           value: stats?.rejectedAppointments ?? 0 },
    { label: 'Total Feedbacks',    value: stats?.totalFeedbacks       ?? 0 },
  ];

  const maxVal = Math.max(...summaryRows.map((r) => r.value), 1);

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>Reports &amp; Analytics</h4>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 0, fontSize: '0.95rem' }}>
          Platform performance overview
        </p>
      </div>

      <div className="row g-4">
        {/* Pie chart */}
        <div className="col-lg-5">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Appointment Status Distribution</h6>
            <div className="d-flex flex-column align-items-center">
              <PieChart slices={apptSlices} size={240} />
              {/* Legend — dots in a row */}
              <div className="d-flex flex-wrap gap-3 mt-3 justify-content-center">
                {apptSlices.map((sl) => (
                  <span key={sl.label} style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ fontSize: '1.2em', color: sl.color, lineHeight: 1 }}>&#9679;</span>
                    <span style={{ color: 'var(--color-text-secondary)' }}>{sl.label}:</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>{sl.value}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary table */}
        <div className="col-lg-7">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Summary Metrics</h6>
            <table className="bmd-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th style={{ width: 70 }}>Value</th>
                  <th>Distribution</th>
                </tr>
              </thead>
              <tbody>
                {summaryRows.map((row) => (
                  <tr key={row.label}>
                    <td style={{ fontWeight: 500 }}>{row.label}</td>
                    <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{row.value}</td>
                    <td>
                      <div style={{ background: 'var(--color-border-light)', borderRadius: 'var(--radius-full)', height: 8, minWidth: 80 }}>
                        <div
                          style={{
                            background: 'var(--color-primary)',
                            borderRadius: 'var(--radius-full)',
                            height: '100%',
                            width: `${Math.round((row.value / maxVal) * 100)}%`,
                            minWidth: row.value > 0 ? '4px' : 0,
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
