import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiCalendar, FiClock, FiCheckCircle, FiXCircle,
  FiSlash, FiList, FiPlus, FiUsers, FiAlertTriangle,
} from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import appointmentService from '../../services/appointmentService';
import toast from 'react-hot-toast';

/* ── stat card ──────────────────────────────────────────── */
function StatCard({ icon, label, value, color }) {
  return (
    <div className="bmd-card h-100" style={{ padding: '1rem 1.25rem' }}>
      <div className="d-flex align-items-center gap-3">
        <div style={{
          width: 42, height: 42, borderRadius: '12px',
          background: `${color}14`, color,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          {icon}
        </div>
        <div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.1 }}>{value ?? '—'}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>{label}</div>
        </div>
      </div>
    </div>
  );
}

export default function MyAppointments() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelId, setCancelId] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [appts, statsData] = await Promise.all([
        appointmentService.getMyAppointments(),
        appointmentService.getPatientStats().catch(() => null),
      ]);
      setAppointments(appts);
      if (statsData) {
        setStats(statsData);
      } else {
        // fallback: compute from list
        setStats({
          total: appts.length,
          pending: appts.filter(a => a.status === 'pending').length,
          approved: appts.filter(a => a.status === 'approved').length,
          completed: appts.filter(a => a.status === 'completed').length,
          cancelled: appts.filter(a => a.status === 'cancelled').length,
          rejected: appts.filter(a => a.status === 'rejected').length,
          missed: appts.filter(a => a.status === 'missed').length,
        });
      }
    } catch {
      setError('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCancel = async () => {
    try {
      await appointmentService.cancelAppointment(cancelId);
      toast.success('Appointment cancelled.');
      setCancelId(null);
      fetchData();
    } catch {
      toast.error('Failed to cancel appointment.');
    }
  };

  const filtered = filter === 'all'
    ? appointments
    : appointments.filter(a => a.status === filter);

  if (loading) return <Loader text="Loading appointments..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <div className="animate-fade-in">
      {/* ── Header ──────────────────────────────────────── */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h4 style={{ fontWeight: 700, margin: 0 }}>My Appointments</h4>
        <div className="d-flex gap-2">
          <button className="btn btn-primary-bmd btn-sm d-flex align-items-center gap-1"
            onClick={() => navigate('/patient/book-appointment')}>
            <FiPlus size={14} /> Book Appointment
          </button>
          <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
            onClick={() => navigate('/patient/doctors')}>
            <FiUsers size={14} /> View Doctors
          </button>
        </div>
      </div>

      {/* ── Stats Cards ─────────────────────────────────── */}
      {stats && (
        <div className="row g-3 mb-4 stagger-children">
          <div className="col-6 col-md-4 col-lg-2 animate-slide-up">
            <StatCard icon={<FiList size={18} />} label="Total" value={stats.total} color="#2563eb" />
          </div>
          <div className="col-6 col-md-4 col-lg-2 animate-slide-up">
            <StatCard icon={<FiClock size={18} />} label="Pending" value={stats.pending} color="#d97706" />
          </div>
          <div className="col-6 col-md-4 col-lg-2 animate-slide-up">
            <StatCard icon={<FiCheckCircle size={18} />} label="Approved" value={stats.approved} color="#059669" />
          </div>
          <div className="col-6 col-md-4 col-lg-2 animate-slide-up">
            <StatCard icon={<FiCalendar size={18} />} label="Completed" value={stats.completed} color="#7c3aed" />
          </div>
          <div className="col-6 col-md-4 col-lg-2 animate-slide-up">
            <StatCard icon={<FiXCircle size={18} />} label="Cancelled" value={stats.cancelled} color="#dc2626" />
          </div>
          <div className="col-6 col-md-4 col-lg-2 animate-slide-up">
            <StatCard icon={<FiSlash size={18} />} label="Rejected" value={stats.rejected} color="#6b7280" />
          </div>
          <div className="col-6 col-md-4 col-lg-2 animate-slide-up">
            <StatCard icon={<FiAlertTriangle size={18} />} label="Missed" value={stats.missed ?? 0} color="#f97316" />
          </div>
        </div>
      )}

      {/* ── Filter Tabs ─────────────────────────────────── */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { key: 'all', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'approved', label: 'Approved' },
          { key: 'completed', label: 'Completed' },
          { key: 'cancelled', label: 'Cancelled' },
          { key: 'rejected', label: 'Rejected' },
          { key: 'missed', label: 'Missed' },
        ].map(({ key, label }) => (
          <button
            key={key}
            className={`btn btn-sm ${filter === key ? 'btn-primary-bmd' : 'btn-outline-secondary'}`}
            onClick={() => setFilter(key)}
          >
            {label} {key !== 'all' && stats ? `(${stats[key] ?? 0})` : ''}
          </button>
        ))}
      </div>

      {/* ── Appointments Table ──────────────────────────── */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FiCalendar size={48} />}
          title={filter === 'all' ? 'No appointments yet' : `No ${filter} appointments`}
          description={filter === 'all' ? 'Book your first appointment to get started.' : 'Try a different filter.'}
        />
      ) : (
        <div className="bmd-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="bmd-table" style={{ margin: 0 }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((apt, idx) => (
                  <tr key={apt.id}>
                    <td style={{ color: 'var(--color-text-muted)' }}>{idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{apt.doctorName || '—'}</div>
                    </td>
                    <td>{apt.date ? new Date(apt.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                    <td><StatusBadge status={apt.status} /></td>
                    <td style={{ color: 'var(--color-text-secondary)', maxWidth: '200px' }}>
                      {apt.remark || '—'}
                    </td>
                    <td>
                      {(apt.status === 'pending' || apt.status === 'approved') && (
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => setCancelId(apt.id)}
                        >
                          Cancel
                        </button>
                      )}
                      {apt.status === 'missed' && (
                        <button
                          className="btn btn-sm btn-ripple"
                          style={{ background: '#f97316', color: '#fff', fontWeight: 600, border: 'none', whiteSpace: 'nowrap' }}
                          onClick={() => navigate('/patient/book-appointment', { state: { doctorId: apt.doctorId, doctorName: apt.doctorName } })}
                        >
                          Book Again
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        show={!!cancelId}
        onHide={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="Cancel Appointment"
        message="Are you sure you want to cancel this appointment? This action cannot be undone."
        confirmText="Yes, Cancel"
        variant="danger"
      />
    </div>
  );
}
