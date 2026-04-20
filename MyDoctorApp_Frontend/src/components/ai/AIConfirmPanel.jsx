import { useState } from 'react';
import { FiCheckCircle, FiLoader } from 'react-icons/fi';

/**
 * Confirmation panel shown when the AI has collected all booking details
 * and needs explicit patient approval before creating the appointment.
 */
export default function AIConfirmPanel({ draftId, onConfirm, isConfirming }) {
  if (!draftId) return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #ecfdf5, #f0f9ff)',
      border: '1.5px solid #10b981',
      borderRadius: 12,
      padding: '14px 16px',
      margin: '8px 0',
    }}>
      <p style={{ margin: '0 0 4px', fontWeight: 700, color: '#065f46', fontSize: '0.9rem' }}>
        ✅ Ready to Confirm
      </p>
      <p style={{ margin: '0 0 12px', color: '#047857', fontSize: '0.82rem' }}>
        Your booking details are saved and ready. Tap Confirm to create your appointment.
        The doctor will review and approve it.
      </p>
      <button
        onClick={() => onConfirm(draftId)}
        disabled={isConfirming}
        style={{
          width: '100%',
          padding: '9px 0',
          border: 'none',
          borderRadius: 8,
          background: isConfirming
            ? '#9ca3af'
            : 'linear-gradient(135deg,#10b981,#0EA5A4)',
          color: '#fff',
          fontWeight: 700,
          fontSize: '0.88rem',
          cursor: isConfirming ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        {isConfirming ? (
          <>
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
            Confirming…
          </>
        ) : (
          <>
            <FiCheckCircle size={16} />
            Confirm Appointment
          </>
        )}
      </button>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
