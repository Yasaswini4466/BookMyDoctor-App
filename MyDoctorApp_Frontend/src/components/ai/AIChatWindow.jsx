import { useRef, useEffect } from 'react';
import { FiSend, FiRefreshCw, FiZap } from 'react-icons/fi';
import AIMessageBubble from './AIMessageBubble';
import AITypingIndicator from './AITypingIndicator';
import AIQuickChips from './AIQuickChips';
import AIConfirmPanel from './AIConfirmPanel';

/**
 * Chat window that renders messages, the input bar, and the confirm panel.
 * This is the core UI of the assistant drawer.
 */
export default function AIChatWindow({
  messages,
  isTyping,
  error,
  inputValue,
  pendingDraftId,
  isConfirming,
  onInputChange,
  onSend,
  onQuickChip,
  onBookDoctor,
  onViewSlots,
  onSelectSlot,
  onConfirm,
  onRetry,
  bottomRef,
}) {
  const isEmpty = messages.length === 0;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend(inputValue);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    }}>
      {/* ── Message list ──────────────────────────────────────── */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px 14px',
        display: 'flex',
        flexDirection: 'column',
      }}>

        {isEmpty && !isTyping && (
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            color: '#9ca3af',
            textAlign: 'center',
            padding: '32px 20px',
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: 'linear-gradient(135deg,#0EA5A4,#3b82f6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff',
            }}>
              <FiZap size={24} />
            </div>
            <div>
              <p style={{ margin: '0 0 4px', fontWeight: 700, color: '#374151', fontSize: '1rem' }}>
                AI Assistant
              </p>
              <p style={{ margin: 0, fontSize: '0.82rem' }}>
                Ask me to find doctors, book appointments, or describe your symptoms for guidance.
              </p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <AIMessageBubble
            key={msg.id}
            message={msg}
            isLoading={false}
            onBookDoctor={onBookDoctor}
            onViewSlots={onViewSlots}
            onSelectSlot={onSelectSlot}
            onConfirm={onConfirm}
            isConfirming={isConfirming}
          />
        ))}

        {isTyping && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginBottom: 12 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg,#0EA5A4,#3b82f6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
            }}>
              <FiZap size={14} />
            </div>
            <div style={{
              padding: '8px 14px',
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '18px 18px 18px 4px',
            }}>
              <AITypingIndicator />
            </div>
          </div>
        )}

        {/* Global confirm panel when draft exists */}
        {pendingDraftId && !isTyping && (
          <AIConfirmPanel
            draftId={pendingDraftId}
            onConfirm={onConfirm}
            isConfirming={isConfirming}
          />
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Error banner ──────────────────────────────────────── */}
      {error && (
        <div style={{
          padding: '8px 14px',
          background: '#fff1f1',
          borderTop: '1px solid #fecaca',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.78rem',
          color: '#b91c1c',
        }}>
          <span>⚠️ {error}</span>
          {onRetry && (
            <button
              onClick={onRetry}
              style={{
                border: '1px solid #b91c1c', borderRadius: 6,
                background: 'transparent', color: '#b91c1c',
                padding: '3px 10px', cursor: 'pointer', fontSize: '0.74rem',
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              <FiRefreshCw size={11} /> Retry
            </button>
          )}
        </div>
      )}

      {/* ── Quick chips ───────────────────────────────────────── */}
      <div style={{ padding: '0 14px 4px', borderTop: '1px solid #f3f4f6' }}>
        <AIQuickChips onSelect={onQuickChip} disabled={isTyping} />
      </div>

      {/* ── Input bar ─────────────────────────────────────────── */}
      <div style={{
        padding: '10px 14px 14px',
        display: 'flex',
        gap: 8,
        alignItems: 'flex-end',
        borderTop: '1px solid #f3f4f6',
      }}>
        <textarea
          value={inputValue}
          onChange={e => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about booking, doctors, or describe symptoms…"
          disabled={isTyping}
          rows={1}
          style={{
            flex: 1,
            resize: 'none',
            border: '1.5px solid',
            borderColor: isTyping ? '#e5e7eb' : '#d1d5db',
            borderRadius: 20,
            padding: '9px 14px',
            fontSize: '0.85rem',
            outline: 'none',
            fontFamily: 'inherit',
            lineHeight: 1.4,
            maxHeight: 100,
            overflowY: 'auto',
            background: isTyping ? '#f9fafb' : '#fff',
            color: '#111827',
            transition: 'border-color 0.15s',
          }}
          onFocus={e => { if (!isTyping) e.target.style.borderColor = '#0EA5A4'; }}
          onBlur={e => { e.target.style.borderColor = '#d1d5db'; }}
        />
        <button
          onClick={() => onSend(inputValue)}
          disabled={isTyping || !inputValue.trim()}
          aria-label="Send message"
          style={{
            width: 40, height: 40, borderRadius: '50%', border: 'none', flexShrink: 0,
            background: isTyping || !inputValue.trim()
              ? '#e5e7eb'
              : 'linear-gradient(135deg,#0EA5A4,#3b82f6)',
            color: isTyping || !inputValue.trim() ? '#9ca3af' : '#fff',
            cursor: isTyping || !inputValue.trim() ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s',
          }}
        >
          <FiSend size={16} />
        </button>
      </div>
    </div>
  );
}
