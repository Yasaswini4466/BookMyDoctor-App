/**
 * Quick action chips displayed at the bottom of the chat for one-tap intents.
 */
const CHIPS = [
  { label: '📅 Book Appointment', message: 'I want to book an appointment', mode: 'BOOKING' },
  { label: '🔍 Find Specialist',  message: 'Help me find a specialist',      mode: 'BOOKING' },
  { label: '❌ Cancel Appointment', message: 'I need to cancel my appointment', mode: 'BOOKING' },
  { label: '🔄 Reschedule',       message: 'I want to reschedule my appointment', mode: 'BOOKING' },
  { label: '🩺 Describe Symptoms', message: 'I have some symptoms I want to discuss', mode: 'TRIAGE' },
];

export default function AIQuickChips({ onSelect, disabled }) {
  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: 6,
      padding: '8px 0',
    }}>
      {CHIPS.map(chip => (
        <button
          key={chip.label}
          onClick={() => !disabled && onSelect(chip.message, chip.mode)}
          disabled={disabled}
          style={{
            border: '1.5px solid',
            borderColor: disabled ? '#e5e7eb' : '#0EA5A4',
            borderRadius: 20,
            padding: '5px 12px',
            fontSize: '0.78rem',
            fontWeight: 500,
            background: 'transparent',
            color: disabled ? '#9ca3af' : '#0EA5A4',
            cursor: disabled ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s, color 0.15s',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => {
            if (!disabled) {
              e.currentTarget.style.background = '#0EA5A4';
              e.currentTarget.style.color = '#fff';
            }
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = disabled ? '#9ca3af' : '#0EA5A4';
          }}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
