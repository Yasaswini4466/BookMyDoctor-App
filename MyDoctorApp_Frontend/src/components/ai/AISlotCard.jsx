import { FiClock, FiCalendar } from 'react-icons/fi';

const SHIFT_LABELS = {
  MORNING_SHIFT:   { label: '🌅 Morning',   bg: '#fef9c3', color: '#a16207' },
  AFTERNOON_SHIFT: { label: '☀️ Afternoon', bg: '#fef3c7', color: '#b45309' },
  NIGHT_SHIFT:     { label: '🌙 Evening',   bg: '#ede9fe', color: '#6d28d9' },
};

/**
 * Slot selection card. Used when the backend returns available time windows
 * for a doctor.
 */
export default function AISlotCard({ slot, onSelect }) {
  const shift = SHIFT_LABELS[slot.shiftType] || { label: slot.shiftType, bg: '#f3f4f6', color: '#374151' };

  const fmt = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h, 10);
    const period = hour >= 12 ? 'PM' : 'AM';
    const display = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${display}:${m} ${period}`;
  };

  return (
    <div style={{
      border: '1.5px solid #e5e7eb',
      borderRadius: 10,
      padding: '10px 12px',
      marginBottom: 6,
      background: '#fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <FiCalendar size={13} color="#0EA5A4" />
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#111827' }}>
            {new Date(slot.date + 'T00:00:00').toLocaleDateString('en-IN', {
              weekday: 'short', day: 'numeric', month: 'short',
            })}
          </span>
          <span style={{
            fontSize: '0.68rem', fontWeight: 600, padding: '1px 7px',
            borderRadius: 20, background: shift.bg, color: shift.color,
          }}>
            {shift.label}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#6b7280', fontSize: '0.76rem' }}>
          <FiClock size={11} />
          {fmt(slot.startTime)} – {fmt(slot.endTime)}
        </div>
        <p style={{ margin: '3px 0 0', fontSize: '0.74rem', color: '#9ca3af' }}>
          {slot.doctorName} · {slot.hospitalName}
        </p>
      </div>

      <button
        onClick={() => onSelect?.(slot)}
        style={{
          padding: '6px 14px',
          border: 'none',
          borderRadius: 8,
          background: 'linear-gradient(135deg,#0EA5A4,#3b82f6)',
          color: '#fff',
          fontSize: '0.78rem',
          fontWeight: 600,
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        Select
      </button>
    </div>
  );
}
