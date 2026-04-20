import { useEffect } from 'react';
import { FiX, FiPlus, FiClock, FiZap } from 'react-icons/fi';
import AIChatWindow from './AIChatWindow';

export default function AIAssistantDrawer({
  isOpen,
  onClose,
  messages,
  isTyping,
  error,
  inputValue,
  pendingDraftId,
  isConfirming,
  conversationId,
  history,
  bottomRef,
  onInputChange,
  onSend,
  onQuickChip,
  onBookDoctor,
  onViewSlots,
  onSelectSlot,
  onConfirm,
  onRetry,
  onNewConversation,
  onLoadConversation,
}) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1100,
          background: 'rgba(0,0,0,0.55)',
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
      />

      <div
        role="dialog"
        aria-label="AI Assistant"
        aria-modal="true"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          height: '100vh',
          width: 'min(420px, 100vw)',
          zIndex: 1101,
          background: '#fff',
          boxShadow: '-8px 0 40px rgba(0,0,0,0.18)',
          display: 'flex',
          flexDirection: 'column',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
          willChange: 'transform',
        }}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '14px 16px',
          background: 'linear-gradient(135deg,#0f172a,#1e3a5f)',
          color: '#fff',
          flexShrink: 0,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'rgba(255,255,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FiZap size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>AI Assistant</p>
            <p style={{ margin: 0, fontSize: '0.72rem', opacity: 0.7 }}>
              Booking | Triage | Doctor Search
            </p>
          </div>

          <button
            onClick={onNewConversation}
            aria-label="New conversation"
            title="New conversation"
            style={{
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: 8,
              background: 'transparent',
              color: '#fff',
              cursor: 'pointer',
              padding: '5px 8px',
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: '0.74rem',
            }}
          >
            <FiPlus size={14} /> New
          </button>

          <button
            onClick={onClose}
            aria-label="Close assistant"
            style={{
              border: 'none', background: 'rgba(255,255,255,0.15)',
              borderRadius: 8, color: '#fff', cursor: 'pointer',
              width: 32, height: 32,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <FiX size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {messages.length > 0 || isTyping ? (
            <AIChatWindow
              messages={messages}
              isTyping={isTyping}
              error={error}
              inputValue={inputValue}
              pendingDraftId={pendingDraftId}
              isConfirming={isConfirming}
              onInputChange={onInputChange}
              onSend={onSend}
              onQuickChip={onQuickChip}
              onBookDoctor={onBookDoctor}
              onViewSlots={onViewSlots}
              onSelectSlot={onSelectSlot}
              onConfirm={onConfirm}
              onRetry={onRetry}
              bottomRef={bottomRef}
            />
          ) : (
            <HistoryPanel
              history={history}
              onLoadConversation={onLoadConversation}
              onNewConversation={onNewConversation}
              onInputChange={onInputChange}
              onSend={onSend}
              onQuickChip={onQuickChip}
              inputValue={inputValue}
            />
          )}
        </div>
      </div>
    </>
  );
}

function HistoryPanel({ history, onLoadConversation, onNewConversation, onInputChange, onSend, onQuickChip, inputValue }) {
  const CHIPS = [
    { label: 'Book Appt', message: 'I want to book an appointment', mode: 'BOOKING' },
    { label: 'Find Doctor', message: 'Help me find a specialist', mode: 'BOOKING' },
    { label: 'Symptoms', message: 'I have some symptoms to discuss', mode: 'TRIAGE' },
    { label: 'Cancel Appt', message: 'Cancel my appointment', mode: 'BOOKING' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 20px' }}>
            <FiZap size={36} style={{ color: '#d1d5db', marginBottom: 12 }} />
            <p style={{ fontWeight: 600, color: '#374151', margin: '0 0 6px' }}>Start a conversation</p>
            <p style={{ fontSize: '0.81rem', margin: 0 }}>
              Use the quick chips below or type a message to get started.
            </p>
          </div>
        ) : (
          <>
            <p style={{
              margin: '0 0 10px', fontSize: '0.78rem', fontWeight: 700,
              color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em',
            }}>
              Recent conversations
            </p>
            {history.slice(0, 8).map(conv => (
              <button
                key={conv.conversationId}
                onClick={() => onLoadConversation(conv.conversationId)}
                style={{
                  width: '100%', textAlign: 'left', border: '1.5px solid #f3f4f6',
                  borderRadius: 10, padding: '10px 12px', marginBottom: 6,
                  background: '#fafafa', cursor: 'pointer',
                  transition: 'border-color 0.15s, background 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = '#0EA5A4';
                  e.currentTarget.style.background = '#f0fdfa';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = '#f3f4f6';
                  e.currentTarget.style.background = '#fafafa';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <FiClock size={12} color="#9ca3af" />
                  <span style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{conv.mode}</span>
                  <span style={{ fontSize: '0.68rem', color: '#9ca3af', marginLeft: 'auto' }}>
                    {conv.messageCount} msg{conv.messageCount !== 1 ? 's' : ''}
                  </span>
                </div>
                <p style={{
                  margin: '3px 0 0', fontSize: '0.83rem', color: '#374151', fontWeight: 500,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {conv.title}
                </p>
              </button>
            ))}
          </>
        )}
      </div>

      <div style={{ padding: '8px 14px 4px', borderTop: '1px solid #f3f4f6', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {CHIPS.map(c => (
          <button
            key={c.label}
            onClick={() => onQuickChip(c.message, c.mode)}
            style={{
              border: '1.5px solid #0EA5A4', borderRadius: 20, padding: '5px 12px',
              fontSize: '0.78rem', fontWeight: 500, background: 'transparent',
              color: '#0EA5A4', cursor: 'pointer', whiteSpace: 'nowrap',
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div style={{ padding: '10px 14px 14px', display: 'flex', gap: 8, alignItems: 'flex-end', borderTop: '1px solid #f3f4f6' }}>
        <textarea
          value={inputValue}
          onChange={e => onInputChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend(inputValue); } }}
          placeholder="Ask about booking, doctors, or symptoms..."
          rows={1}
          style={{
            flex: 1, resize: 'none', border: '1.5px solid #d1d5db', borderRadius: 20,
            padding: '9px 14px', fontSize: '0.85rem', outline: 'none',
            fontFamily: 'inherit', lineHeight: 1.4, maxHeight: 100, overflowY: 'auto',
          }}
          onFocus={e => { e.target.style.borderColor = '#0EA5A4'; }}
          onBlur={e => { e.target.style.borderColor = '#d1d5db'; }}
        />
        <button
          onClick={() => onSend(inputValue)}
          disabled={!inputValue.trim()}
          style={{
            width: 40, height: 40, borderRadius: '50%', border: 'none', flexShrink: 0,
            background: !inputValue.trim() ? '#e5e7eb' : 'linear-gradient(135deg,#0EA5A4,#3b82f6)',
            color: !inputValue.trim() ? '#9ca3af' : '#fff',
            cursor: !inputValue.trim() ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 21l21-9L2 3v7l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}