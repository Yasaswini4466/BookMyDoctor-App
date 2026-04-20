import { useState, useEffect } from 'react';
import { FiCalendar, FiCheckCircle, FiXCircle, FiUser, FiPhone, FiMail } from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import Avatar from '../../components/Avatar';
import appointmentService from '../../services/appointmentService';
import toast from 'react-hot-toast';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionModal, setActionModal] = useState({ show: false, id: null, action: '', remark: '' });
  const [filter, setFilter] = useState('ALL');

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await appointmentService.getDoctorAppointments();
      setAppointments(data);
    } catch {
      setError('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const DEFAULT_REMARKS = {
    APPROVED: 'Appointment approved.',
    REJECTED: 'Appointment rejected.',
    MISSED: 'Patient did not attend.',
    COMPLETED: 'Appointment completed.',
  };

  const ACTION_VERBS = {
    APPROVED: 'approved',
    REJECTED: 'rejected',
    MISSED: 'marked as no-show',
    COMPLETED: 'completed',
  };

  const ACTION_SUCCESS_MESSAGES = {
    APPROVED: 'Appointment approved successfully.',
    REJECTED: 'Appointment rejected successfully.',
    MISSED: 'Appointment marked as missed. Notification email sent.',
    COMPLETED: 'Appointment completed successfully.',
  };

  const handleAction = async () => {
    const { id, action, remark } = actionModal;
    const status = action.toUpperCase();
    try {
      await appointmentService.updateAppointmentStatus(id, status, remark || DEFAULT_REMARKS[status] || action);
      toast.success(ACTION_SUCCESS_MESSAGES[status] || `Appointment ${ACTION_VERBS[status] || action.toLowerCase()} successfully.`);
      closeAction();
      fetchAppointments();
    } catch (error) {
      // Backend may complete status update but still respond with an error payload.
      try {
        const latest = await appointmentService.getDoctorAppointments();
        setAppointments(Array.isArray(latest) ? latest : []);
        const updated = (latest || []).find((a) => String(a.appointmentId || a.id) === String(id));
        const latestStatus = String(updated?.appointmentStatus || updated?.status || '').toUpperCase();
        if (latestStatus === status) {
          toast.success(ACTION_SUCCESS_MESSAGES[status] || `Appointment ${ACTION_VERBS[status] || action.toLowerCase()} successfully.`);
          closeAction();
          return;
        }
      } catch {
        // Ignore verification errors and continue to show original failure details.
      }

      const data = error?.response?.data;
      const statusCode = error?.response?.status;
      const message =
        (typeof data === 'string' && data) ||
        data?.message ||
        data?.error ||
        error?.message ||
        `Failed to update appointment status to ${action.toLowerCase()}.`;

      const debug = error?.frontendDebug;
      if (debug?.attemptedStatuses?.length) {
        const first = debug.firstAttempt || {};
        const second = debug.secondAttempt || {};
        toast.error(
          `No-Show failed (${debug.attemptedStatuses.join(' -> ')}). ` +
          `First: [${first.statusCode || '-'}] ${first.message || 'n/a'}. ` +
          `Second: [${second.statusCode || '-'}] ${second.message || 'n/a'}.`
        );
        return;
      }

      toast.error(`[${statusCode || '-'}] ${message}`);
    }
  };

  const openAction = (id, action) => setActionModal({ show: true, id, action, remark: '' });
  const closeAction = () => setActionModal({ show: false, id: null, action: '', remark: '' });

  const getModalConfig = () => {
    const { action } = actionModal;
    if (action === 'APPROVED') return { title: 'Approve Appointment', message: 'Approve this appointment?', confirmText: 'Approve', variant: 'success' };
    if (action === 'REJECTED') return { title: 'Reject Appointment', message: 'Reject this appointment? This cannot be undone.', confirmText: 'Reject', variant: 'danger' };
    if (action === 'MISSED') return { title: 'Mark as No-Show', message: 'Mark this appointment as missed? The patient did not show up.', confirmText: 'Mark Missed', variant: 'warning' };
    return { title: 'Complete Appointment', message: 'Mark this appointment as completed?', confirmText: 'Complete', variant: 'primary' };
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const formatTime = (t) => {
    if (!t) return '—';
    const [h, m] = t.split(':');
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  };

  const filtered = filter === 'ALL'
    ? appointments
    : appointments.filter((a) => (a.appointmentStatus || '').toUpperCase() === filter);

  const statusCounts = appointments.reduce((acc, a) => {
    const s = (a.appointmentStatus || '').toUpperCase();
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  if (loading) return <Loader text="Loading appointments..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchAppointments} />;

  const modalCfg = getModalConfig();

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>My Appointments</h4>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 0, fontSize: '0.95rem' }}>
          Manage patient appointment requests
        </p>
      </div>

      {/* Filter tabs */}
      <div className="d-flex gap-2 mb-4 flex-wrap">
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED', 'MISSED'].map((s) => {
          const count = s === 'ALL' ? appointments.length : (statusCounts[s] || 0);
          const isActive = filter === s;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                padding: '0.35rem 1rem',
                borderRadius: '20px',
                fontSize: '0.82rem',
                fontWeight: 600,
                border: isActive ? 'none' : '1px solid var(--color-border)',
                background: isActive ? 'var(--color-primary)' : '#fff',
                color: isActive ? '#fff' : 'var(--color-text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {s.charAt(0) + s.slice(1).toLowerCase()} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<FiCalendar size={48} />} title="No appointments" description={filter === 'ALL' ? 'You have no appointment requests yet.' : `No ${filter.toLowerCase()} appointments.`} />
      ) : (
        <div className="row g-3">
          {filtered.map((apt) => {
            const patient = apt.patient || {};
            const aptId = apt.appointmentId || apt.id;
            const status = (apt.appointmentStatus || apt.status || '').toUpperCase();

            return (
              <div key={aptId} className="col-md-6 col-lg-4 animate-slide-up">
                <div className="bmd-card h-100" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
                  {/* Top: avatar + name + status badge */}
                  <div className="d-flex align-items-start justify-content-between mb-1">
                    <div className="d-flex align-items-center gap-2">
                      <Avatar
                        name={patient.patientName || 'Patient'}
                        seed={patient.patientId != null ? String(patient.patientId) : undefined}
                        role="patient"
                        gender={patient.gender}
                        size={42}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-secondary)', lineHeight: 1.2 }}>
                          {patient.patientName || '—'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                          {[patient.gender, patient.age ? `${patient.age} yrs` : null].filter(Boolean).join(', ') || '—'}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={status.toLowerCase()} />
                  </div>

                  {/* Contact + date */}
                  <div className="d-flex flex-column gap-1 my-3" style={{ fontSize: '0.83rem', color: 'var(--color-text-secondary)' }}>
                    {patient.email && (
                      <span className="d-flex align-items-center gap-2">
                        <FiMail size={13} style={{ flexShrink: 0 }} /> {patient.email}
                      </span>
                    )}
                    {patient.mobileNo && (
                      <span className="d-flex align-items-center gap-2">
                        <FiPhone size={13} style={{ flexShrink: 0 }} /> {patient.mobileNo}
                      </span>
                    )}
                    <span className="d-flex align-items-center gap-2">
                      <FiCalendar size={13} style={{ flexShrink: 0 }} />
                      {apt.appointmentDate
                        ? `${apt.appointmentDate}${apt.appointmentTime ? ` at ${formatTime(apt.appointmentTime)}` : ''}`
                        : '—'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto d-flex flex-column gap-2">
                    {status === 'PENDING' && (
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-ripple flex-fill d-flex align-items-center justify-content-center gap-1"
                          style={{ background: '#16a34a', color: '#fff', fontWeight: 600, border: 'none' }}
                          onClick={() => openAction(aptId, 'APPROVED')}
                        >
                          <FiCheckCircle size={14} /> Approve
                        </button>
                        <button
                          className="btn btn-sm btn-ripple flex-fill d-flex align-items-center justify-content-center gap-1"
                          style={{ background: '#dc2626', color: '#fff', fontWeight: 600, border: 'none' }}
                          onClick={() => openAction(aptId, 'REJECTED')}
                        >
                          <FiXCircle size={14} /> Reject
                        </button>
                      </div>
                    )}
                    {status === 'APPROVED' && (
                      <div className="d-flex flex-column gap-2">
                        <button
                          className="btn btn-primary-bmd btn-sm btn-ripple w-100 d-flex align-items-center justify-content-center gap-1"
                          onClick={() => openAction(aptId, 'COMPLETED')}
                        >
                          <FiCheckCircle size={14} /> Mark Complete
                        </button>
                        <button
                          className="btn btn-sm btn-ripple w-100 d-flex align-items-center justify-content-center gap-1"
                          style={{ background: '#f97316', color: '#fff', fontWeight: 600, border: 'none' }}
                          onClick={() => openAction(aptId, 'MISSED')}
                        >
                          <FiXCircle size={14} /> Mark as No-Show
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Action modal with remark input */}
      {actionModal.show && (
        <ConfirmModal
          show={actionModal.show}
          onHide={closeAction}
          onConfirm={handleAction}
          {...modalCfg}
        >
          <div className="mt-3">
            <label className="form-label" style={{ fontSize: '0.85rem' }}>Remark (optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="Add a remark..."
              value={actionModal.remark}
              onChange={(e) => setActionModal((prev) => ({ ...prev, remark: e.target.value }))}
            />
          </div>
        </ConfirmModal>
      )}
    </div>
  );
}
