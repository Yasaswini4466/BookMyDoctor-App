import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiCalendar, FiClock, FiEdit2, FiX, FiSave } from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';
import doctorService from '../../services/doctorService';
import toast from 'react-hot-toast';

/* -- Constants ------------------------------------------- */
const SHIFT_OPTIONS = [
  { value: 'MORNING_SHIFT',   label: 'Morning Shift',   defaultStart: '08:00', defaultEnd: '12:00' },
  { value: 'AFTERNOON_SHIFT', label: 'Afternoon Shift', defaultStart: '12:00', defaultEnd: '18:00' },
  { value: 'NIGHT_SHIFT',     label: 'Night Shift',     defaultStart: '18:00', defaultEnd: '22:00' },
];

const SHIFT_COLORS = {
  MORNING_SHIFT:   { bg: '#fff8e1', color: '#f59e0b', border: '#fbbf24' },
  AFTERNOON_SHIFT: { bg: '#e0f2fe', color: '#0284c7', border: '#38bdf8' },
  NIGHT_SHIFT:     { bg: '#ede9fe', color: '#7c3aed', border: '#a78bfa' },
};

const TIME_PRESETS = [
  '05:00','06:00','07:00','08:00','09:00','10:00','11:00','12:00',
  '13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00',
  '21:00','22:00','23:00','00:00',
];

/* -- Helpers --------------------------------------------- */
function formatTime12(t) {
  if (!t) return '-';
  const [h, m] = t.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12  = hour % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatShift(s) {
  return SHIFT_OPTIONS.find((o) => o.value === s)?.label || s || '-';
}

/* -- Time Selector --------------------------------------- */
function TimeSelector({ label, value, onChange, shiftKey }) {
  const [custom, setCustom] = useState(!TIME_PRESETS.includes(value));

  // When shift type auto-fills a preset value, switch back to pill mode
  useEffect(() => {
    if (TIME_PRESETS.includes(value)) setCustom(false);
  }, [shiftKey, value]);

  const pill = (t) => (
    <button
      key={t}
      type="button"
      onClick={() => { onChange(t); setCustom(false); }}
      style={{
        padding: '3px 8px',
        fontSize: '0.73rem',
        borderRadius: '10px',
        border: value === t && !custom
          ? '1.5px solid var(--color-primary)'
          : '1.5px solid var(--color-border)',
        background: value === t && !custom ? 'var(--color-primary)' : 'var(--color-bg)',
        color: value === t && !custom ? '#fff' : 'var(--color-text-secondary)',
        cursor: 'pointer',
        transition: 'all 0.12s',
        whiteSpace: 'nowrap',
      }}
    >
      {formatTime12(t)}
    </button>
  );

  return (
    <div>
      <div
        className="d-flex align-items-center justify-content-between mb-2"
        style={{ fontSize: '0.88rem', fontWeight: 600 }}
      >
        <span>{label}</span>
        <button
          type="button"
          onClick={() => setCustom((c) => !c)}
          style={{
            fontSize: '0.75rem',
            fontWeight: 600,
            padding: '2px 9px',
            borderRadius: '10px',
            border: custom ? '1.5px solid #d97706' : '1.5px solid var(--color-border)',
            background: custom ? '#fffbeb' : 'var(--color-bg)',
            color: custom ? '#d97706' : 'var(--color-text-muted)',
            cursor: 'pointer',
          }}
        >
          {custom ? '< Presets' : 'Custom...'}
        </button>
      </div>

      {!custom ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {TIME_PRESETS.map(pill)}
        </div>
      ) : (
        <div className="d-flex align-items-center gap-2">
          <input
            type="time"
            className="form-control form-control-sm"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            style={{ maxWidth: '140px' }}
            required
          />
          <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
            = {formatTime12(value)}
          </span>
        </div>
      )}
    </div>
  );
}

/* -- Slot Form (shared by Add & Edit) -------------------- */
function SlotForm({ initial = {}, onSubmit, submitting, submitLabel = '+ Add Slot', showCancel, onCancel }) {
  const [form, setForm] = useState({
    fromDate:  initial.fromDate  || '',
    endDate:   initial.endDate   || '',
    shiftType: initial.shiftType || 'MORNING_SHIFT',
    startTime: initial.startTime || '08:00',
    endTime:   initial.endTime   || '12:00',
  });

  const handleShiftChange = (val) => {
    const shift = SHIFT_OPTIONS.find((s) => s.value === val);
    setForm((f) => ({
      ...f,
      shiftType: val,
      startTime: shift?.defaultStart || f.startTime,
      endTime:   shift?.defaultEnd   || f.endTime,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fromDate || !form.endDate) { toast.error('Please select both dates.'); return; }
    if (new Date(form.fromDate) > new Date(form.endDate)) {
      toast.error('From date must be before or equal to end date.'); return;
    }
    if (!form.startTime || !form.endTime) { toast.error('Please select start and end times.'); return; }
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Date + Shift row */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-md-4">
          <label className="form-label">From Date</label>
          <input
            type="date"
            className="form-control"
            value={form.fromDate}
            onChange={(e) => setForm((f) => ({ ...f, fromDate: e.target.value }))}
            required
          />
        </div>
        <div className="col-sm-6 col-md-4">
          <label className="form-label">To Date</label>
          <input
            type="date"
            className="form-control"
            value={form.endDate}
            min={form.fromDate || undefined}
            onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
            required
          />
        </div>
        <div className="col-sm-12 col-md-4">
          <label className="form-label">Shift Type</label>
          <select
            className="form-select"
            value={form.shiftType}
            onChange={(e) => handleShiftChange(e.target.value)}
          >
            {SHIFT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Time selectors */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1.25rem',
          marginBottom: '1.25rem',
        }}
        className="time-grid"
      >
        <div
          className="bmd-card"
          style={{ padding: '0.9rem 1rem', background: 'var(--color-bg)' }}
        >
          <TimeSelector
            label="Start Time"
            value={form.startTime}
            onChange={(val) => setForm((f) => ({ ...f, startTime: val }))}
            shiftKey={form.shiftType}
          />
        </div>
        <div
          className="bmd-card"
          style={{ padding: '0.9rem 1rem', background: 'var(--color-bg)' }}
        >
          <TimeSelector
            label="End Time"
            value={form.endTime}
            onChange={(val) => setForm((f) => ({ ...f, endTime: val }))}
            shiftKey={form.shiftType}
          />
        </div>
      </div>

      {/* Preview */}
      {form.startTime && form.endTime && (
        <div
          style={{
            fontSize: '0.85rem',
            color: 'var(--color-text-secondary)',
            marginBottom: '1rem',
            padding: '0.5rem 0.85rem',
            borderRadius: '8px',
            background: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            display: 'inline-block',
          }}
        >
          <FiClock size={13} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          <strong>{formatShift(form.shiftType)}</strong>
           | 
          {form.fromDate ? formatDate(form.fromDate) : '-'}
          {' '}to{' '}
          {form.endDate ? formatDate(form.endDate) : '-'}
           | 
          {formatTime12(form.startTime)} - {formatTime12(form.endTime)}
        </div>
      )}

      {/* Actions */}
      <div className="d-flex align-items-center gap-2">
        <button
          type="submit"
          className="btn btn-primary-bmd btn-ripple d-inline-flex align-items-center gap-2"
          disabled={submitting}
        >
          {submitting
            ? <span className="spinner-border spinner-border-sm" />
            : <><FiSave size={14} /> {submitLabel}</>}
        </button>
        {showCancel && (
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
            <FiX size={14} /> Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/* -- Edit Modal ------------------------------------------ */
function EditModal({ slot, onClose, onSave, saving }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.45)',
        zIndex: 1050,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
        overflowY: 'auto',
      }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bmd-card animate-fade-in"
        style={{
          maxWidth: '780px', width: '100%',
          maxHeight: '92vh', overflowY: 'auto',
        }}
      >
        {/* Modal header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h6 style={{ fontWeight: 800, margin: 0 }}>
            <FiEdit2 size={16} style={{ marginRight: 8, verticalAlign: 'middle', color: 'var(--color-primary)' }} />
            Edit Availability Slot
          </h6>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none', background: 'transparent',
              cursor: 'pointer', color: 'var(--color-text-muted)',
              lineHeight: 1, padding: '2px',
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        <SlotForm
          initial={slot}
          onSubmit={onSave}
          submitting={saving}
          submitLabel="Save Changes"
          showCancel
          onCancel={onClose}
        />
      </div>
    </div>
  );
}

/* -- Main Component -------------------------------------- */
export default function Availability() {
  const [slots, setSlots]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [adding, setAdding]     = useState(false);
  const [addKey, setAddKey]     = useState(0);
  const [deleteId, setDeleteId] = useState(null);
  const [editSlot, setEditSlot] = useState(null);
  const [editSaving, setEditSaving] = useState(false);

  const fetchSlots = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorService.getMyAvailability();
      setSlots(Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load availability.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSlots(); }, []);

  const handleAdd = async (formData) => {
    setAdding(true);
    try {
      await doctorService.addAvailability(formData);
      toast.success('Availability slot added.');
      setAddKey((k) => k + 1); // reset the add form
      fetchSlots();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add slot.');
    } finally {
      setAdding(false);
    }
  };

  const handleUpdate = async (formData) => {
    setEditSaving(true);
    try {
      await doctorService.updateAvailability({ ...formData, availabilityId: editSlot.availabilityId });
      toast.success('Availability slot updated.');
      setEditSlot(null);
      fetchSlots();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update slot.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await doctorService.deleteAvailability(deleteId);
      toast.success('Slot removed.');
      setDeleteId(null);
      fetchSlots();
    } catch {
      toast.error('Failed to remove slot.');
    }
  };

  if (loading) return <Loader text="Loading availability..." />;
  if (error)   return <ErrorAlert message={error} onRetry={fetchSlots} />;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>Availability Management</h4>
        <p style={{ color: 'var(--color-text-secondary)', margin: 0, fontSize: '0.92rem' }}>
          Set and manage the dates and times when you are available for appointments.
        </p>
      </div>

      {/* Add slot form */}
      <div className="bmd-card mb-4">
        <h6 className="mb-3" style={{ fontWeight: 700 }}>
          <FiClock size={16} style={{ marginRight: 8, verticalAlign: 'middle', color: 'var(--color-primary)' }} />
          Add Availability Slot
        </h6>
        <SlotForm
          key={addKey}
          onSubmit={handleAdd}
          submitting={adding}
          submitLabel="+ Add Slot"
        />
      </div>

      {/* Slots table */}
      {slots.length === 0 ? (
        <EmptyState
          icon={<FiCalendar size={48} />}
          title="No availability slots"
          description="Add your first availability slot using the form above."
        />
      ) : (
        <>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h6 style={{ fontWeight: 700, margin: 0 }}>
              Configured Slots
              <span
                style={{
                  marginLeft: 8, fontSize: '0.78rem', fontWeight: 600,
                  background: 'var(--color-primary)', color: '#fff',
                  borderRadius: '10px', padding: '1px 8px',
                }}
              >
                {slots.length}
              </span>
            </h6>
          </div>

          <div className="table-responsive">
            <table className="bmd-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>From Date</th>
                  <th>To Date</th>
                  <th>Shift</th>
                  <th>Timing</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {slots.map((slot, idx) => {
                  const sc = SHIFT_COLORS[slot.shiftType] || {};
                  return (
                    <tr key={slot.availabilityId || idx}>
                      <td style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>{formatDate(slot.fromDate)}</td>
                      <td>{formatDate(slot.endDate)}</td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '3px 10px', borderRadius: '12px',
                            fontSize: '0.8rem', fontWeight: 600,
                            background: sc.bg || '#f3f4f6',
                            color: sc.color || '#374151',
                            border: `1px solid ${sc.border || '#d1d5db'}`,
                          }}
                        >
                          {formatShift(slot.shiftType)}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {formatTime12(slot.startTime)}
                        <span style={{ color: 'var(--color-text-muted)', margin: '0 4px' }}>-</span>
                        {formatTime12(slot.endTime)}
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                            onClick={() => setEditSlot(slot)}
                          >
                            <FiEdit2 size={13} /> Edit
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
                            onClick={() => setDeleteId(slot.availabilityId)}
                          >
                            <FiTrash2 size={13} /> Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Edit modal */}
      {editSlot && (
        <EditModal
          slot={editSlot}
          onClose={() => setEditSlot(null)}
          onSave={handleUpdate}
          saving={editSaving}
        />
      )}

      {/* Delete confirm */}
      <ConfirmModal
        show={!!deleteId}
        onHide={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Remove Slot"
        message="Are you sure you want to remove this availability slot?"
        confirmText="Yes, Remove"
        variant="danger"
      />
    </div>
  );
}
