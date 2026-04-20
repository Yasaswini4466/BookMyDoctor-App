import { FiZap } from 'react-icons/fi';

/**
 * Floating AI assistant button — fixed bottom-right on patient pages.
 * A glowing ring pulses when no conversation has started yet.
 */
export default function AIFloatingButton({ onClick, hasHistory }) {
  return (
    <button
      onClick={onClick}
      aria-label="Open AI Assistant"
      style={{
        position: 'fixed',
        bottom: 28,
        right: 28,
        zIndex: 1000,
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #0EA5A4, #3b82f6)',
        border: 'none',
        cursor: 'pointer',
        boxShadow: '0 4px 20px rgba(14,165,164,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'scale(1.1)';
        e.currentTarget.style.boxShadow = '0 6px 28px rgba(14,165,164,0.6)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(14,165,164,0.45)';
      }}
    >
      {/* Pulse ring when no history */}
      {!hasHistory && (
        <span style={{
          position: 'absolute',
          inset: -6,
          borderRadius: '50%',
          border: '2px solid rgba(14,165,164,0.5)',
          animation: 'ai-pulse 1.8s ease-in-out infinite',
        }} />
      )}
      <FiZap size={22} />

      <style>{`
        @keyframes ai-pulse {
          0%   { transform: scale(1);   opacity: 0.8; }
          70%  { transform: scale(1.4); opacity: 0; }
          100% { transform: scale(1.4); opacity: 0; }
        }
      `}</style>
    </button>
  );
}
