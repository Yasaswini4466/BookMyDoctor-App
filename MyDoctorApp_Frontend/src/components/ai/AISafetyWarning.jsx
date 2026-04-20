import { FiAlertTriangle } from 'react-icons/fi';

/**
 * Red safety banner shown when the AI detects urgent symptoms.
 * Always displayed ABOVE the doctor/specialty suggestions.
 */
export default function AISafetyWarning({ warning }) {
  if (!warning) return null;

  return (
    <div style={{
      background: '#fff1f1',
      border: '1.5px solid #ef4444',
      borderRadius: 10,
      padding: '12px 14px',
      margin: '8px 0',
      display: 'flex',
      gap: 10,
      alignItems: 'flex-start',
    }}>
      <FiAlertTriangle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
      <div>
        <p style={{ margin: 0, fontWeight: 700, color: '#b91c1c', fontSize: '0.88rem' }}>
          ⚠️ Urgent — Please seek immediate medical attention
        </p>
        <p style={{ margin: '4px 0 0', color: '#7f1d1d', fontSize: '0.82rem', lineHeight: 1.5 }}>
          {warning}
        </p>
      </div>
    </div>
  );
}
