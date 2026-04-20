import { useState, useEffect } from 'react';
import { FiCalendar, FiTrash2, FiCheckCircle, FiXCircle, FiAlertTriangle } from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import Avatar from '../../components/Avatar';
import appointmentService from '../../services/appointmentService';
import toast from 'react-hot-toast';

const STATUS_FILTERS = ['ALL', 'PENDING', 'APPROVED', 'COMPLETED', 'CANCELLED', 'REJECTED', 'MISSED'];

export default function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [deleteId, setDeleteId] = useState(null);
  const [actionModal, setActionModal] = useState({ show: false, id: null, action: '', remark: '' });

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await appointmentService.getAllAppointments();
      setAppointments(data);
    } catch {
      setError('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleDelete = async () => {
    try {
      await appointmentService.deleteAppointment(deleteId);
      toast.success('Appointment deleted.');
      setDeleteId(null);
      fetchAppointments();
    } catch {
      toast.error('Failed to delete appointment.');
    }
  };

  const DEFAULT_REMARKS = {
    APPROVED: 'Appointment approved.',
    REJECTED: 'Appointment rejected.',
    MISSED: 'Patient did not attend.',
  };

  const ACTION_SUCCESS_MESSAGES = {
    APPROVED: 'Appointment approved successfully.',
    REJECTED: 'Appointment rejected successfully.',
    MISSED: 'Appointment marked as missed. Notification email sent.',
  };

  const handleAction = async () => {
    const { id, action, remark } = actionModal;
    const status = action.toUpperCase();
    try {
      await appointmentService.updateAppointmentStatus(id, status, remark || DEFAULT_REMARKS[status] || status);
      toast.success(ACTION_SUCCESS_MESSAGES[status] || `Appointment marked as ${status.toLowerCase()}.`);
      closeAction();
      fetchAppointments();
    } catch (error) {
      // Backend may update state successfully while still returning an error response.
      try {
        const latest = await appointmentService.getAllAppointments();
        setAppointments(Array.isArray(latest) ? latest : []);
        const updated = (latest || []).find((a) => String(a.appointmentId || a.id) === String(id));
        const latestStatus = String(updated?.appointmentStatus || updated?.status || '').toUpperCase();
        if (latestStatus === status) {
          toast.success(ACTION_SUCCESS_MESSAGES[status] || `Appointment marked as ${status.toLowerCase()}.`);
          closeAction();
          return;
        }
      } catch {
        // Ignore verification errors and show original failure details.
      }

      const data = error?.response?.data;
      const statusCode = error?.response?.status;
      const message =
        (typeof data === 'string' && data) ||
        data?.message ||
        data?.error ||
        error?.message ||
        'Failed to update appointment status.';
      toast.error(`[${statusCode || '-'}] ${message}`);
    }
  };

  const openAction = (id, action) => setActionModal({ show: true, id, action, remark: '' });
  const closeAction = () => setActionModal({ show: false, id: null, action: '', remark: '' });

  const getActionConfig = () => {
    const { action } = actionModal;
    if (action === 'APPROVED') return { title: 'Approve Appointment', message: 'Approve this appointment for the patient?', confirmText: 'Approve', variant: 'success' };
    if (action === 'REJECTED') return { title: 'Reject Appointment', message: 'Reject this appointment? The patient will be notified.', confirmText: 'Reject', variant: 'danger' };
    if (action === 'MISSED') return { title: 'Mark as No-Show', message: 'Mark this appointment as missed? The patient did not show up.', confirmText: 'Mark No-Show', variant: 'warning' };
    return { title: 'Update Status', message: 'Update this appointment status?', confirmText: 'Confirm', variant: 'primary' };
  };

  const filtered = filter === 'ALL'
    ? appointments
    : appointments.filter(a => (a.status || '').toUpperCase() === filter);

  const counts = appointments.reduce((acc, a) => {
    const s = (a.status || '').toUpperCase();
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  if (loading) return <Loader text="Loading appointments..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchAppointments} />;

  const actionCfg = getActionConfig();

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>Manage Appointments</h4>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 0, fontSize: '0.95rem' }}>
          Review and manage all patient appointments
        </p>
      </div>

      {/* Filter tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {STATUS_FILTERS.map((s) => {
          const count = s === 'ALL' ? appointments.length : (counts[s] || 0);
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
        <EmptyState icon={<FiCalendar size={48} />} title="No appointments" description="No appointments match the current filter." />
      ) : (
        <div className="bmd-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="bmd-table" style={{ margin: 0 }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Remark</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((apt, idx) => {
                  const status = (apt.status || '').toUpperCase();
                  return (
                    <tr key={apt.id}>
                      <td style={{ color: 'var(--color-text-muted)' }}>{idx + 1}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <Avatar name={apt.patientName || 'P'} seed={apt.patientId != null ? String(apt.patientId) : undefined} role="patient" size={30} />
                          <span style={{ fontWeight: 600 }}>{apt.patientName || '—'}</span>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <Avatar name={apt.doctorName || 'D'} seed={apt.doctorId != null ? String(apt.doctorId) : undefined} role="doctor" size={30} />
                          <span style={{ color: 'var(--color-text-secondary)' }}>{apt.doctorName || '—'}</span>
                        </div>
                      </td>
                      <td>{apt.date ? new Date(apt.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                      <td><StatusBadge status={apt.status} /></td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: 150, fontSize: '0.83rem' }}>{apt.remark || '—'}</td>
                      <td>
                        <div className="d-flex gap-1 flex-wrap">
                          {status === 'PENDING' && (
                            <>
                              <button
                                className="btn btn-sm d-flex align-items-center gap-1"
                                style={{ background: '#16a34a', color: '#fff', border: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
                                onClick={() => openAction(apt.id, 'APPROVED')}
                              >
                                <FiCheckCircle size={13} /> Approve
                              </button>
                              <button
                                className="btn btn-sm d-flex align-items-center gap-1"
                                style={{ background: '#dc2626', color: '#fff', border: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
                                onClick={() => openAction(apt.id, 'REJECTED')}
                              >
                                <FiXCircle size={13} /> Reject
                              </button>
                            </>
                          )}
                          {status === 'APPROVED' && (
                            <button
                              className="btn btn-sm d-flex align-items-center gap-1"
                              style={{ background: '#f97316', color: '#fff', border: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
                              onClick={() => openAction(apt.id, 'MISSED')}
                            >
                              <FiAlertTriangle size={13} /> No-Show
                            </button>
                          )}
                          <button
                            className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
                            onClick={() => setDeleteId(apt.id)}
                          >
                            <FiTrash2 size={13} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      <ConfirmModal
        show={!!deleteId}
        onHide={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Appointment"
        message="Are you sure you want to delete this appointment? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />

      {/* Status action modal */}
      {actionModal.show && (
        <ConfirmModal
          show={actionModal.show}
          onHide={closeAction}
          onConfirm={handleAction}
          {...actionCfg}
        >
          <div className="mt-3">
            <label className="form-label" style={{ fontSize: '0.85rem' }}>Remark (optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="Add a remark..."
              value={actionModal.remark}
              onChange={(e) => setActionModal(prev => ({ ...prev, remark: e.target.value }))}
            />
          </div>
        </ConfirmModal>
      )}
    </div>
  );
}
