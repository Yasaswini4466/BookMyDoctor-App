import { FiZap } from 'react-icons/fi';
import AITypingIndicator from './AITypingIndicator';
import AISafetyWarning from './AISafetyWarning';
import AIDoctorCard from './AIDoctorCard';
import AISlotCard from './AISlotCard';
import AIConfirmPanel from './AIConfirmPanel';

/**
 * Renders a single message bubble in the AI chat.
 * For assistant messages that carry structured data, also renders
 * doctor cards, slot cards, safety warnings, and confirm panels.
 */
export default function AIMessageBubble({
  message,
  isLoading,
  onBookDoctor,
  onViewSlots,
  onSelectSlot,
  onConfirm,
  isConfirming,
}) {
  const isUser = message.role === 'user';
  const data   = message?.data;

  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      alignItems: 'flex-end',
      gap: 8,
      marginBottom: 12,
    }}>
      {/* Avatar */}
      {!isUser && (
        <div style={{
          width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg,#0EA5A4,#3b82f6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff',
        }}>
          <FiZap size={14} />
        </div>
      )}

      <div style={{ maxWidth: '82%', display: 'flex', flexDirection: 'column', gap: 4 }}>

        {/* Text bubble */}
        <div style={{
          padding: '10px 14px',
          borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          background: isUser
            ? 'linear-gradient(135deg,#0EA5A4,#3b82f6)'
            : message.isError ? '#fff1f1' : '#f9fafb',
          color: isUser ? '#fff' : message.isError ? '#b91c1c' : '#111827',
          fontSize: '0.85rem',
          lineHeight: 1.55,
          border: isUser ? 'none' : '1px solid #e5e7eb',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}>
          {isLoading ? <AITypingIndicator /> : message.content}
        </div>

        {/* Structured data rendered below assistant messages */}
        {!isUser && data && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>

            {/* Safety warning — always first */}
            {data.isUrgent && <AISafetyWarning warning={data.safetyWarning} />}

            {/* Specialty chips for triage */}
            {data.suggestedSpecialties?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {data.suggestedSpecialties.map(spec => (
                  <span key={spec} style={{
                    background: '#eff6ff', color: '#1d4ed8',
                    fontSize: '0.74rem', fontWeight: 600,
                    padding: '3px 10px', borderRadius: 20,
                    border: '1px solid #bfdbfe',
                  }}>
                    {spec}
                  </span>
                ))}
              </div>
            )}

            {/* Doctor cards */}
            {data.suggestedDoctors?.length > 0 && (
              <div>
                {data.suggestedDoctors.map(doc => (
                  <AIDoctorCard
                    key={doc.doctorId}
                    doctor={doc}
                    onBook={onBookDoctor}
                    onViewSlots={onViewSlots}
                  />
                ))}
              </div>
            )}

            {/* Slot cards */}
            {data.suggestedSlots?.length > 0 && (
              <div>
                {data.suggestedSlots.map((slot, i) => (
                  <AISlotCard key={i} slot={slot} onSelect={onSelectSlot} />
                ))}
              </div>
            )}

            {/* Confirm panel */}
            {data.requiresConfirmation && data.draftId && (
              <AIConfirmPanel
                draftId={data.draftId}
                onConfirm={onConfirm}
                isConfirming={isConfirming}
              />
            )}
          </div>
        )}

        {/* Timestamp */}
        <span style={{
          fontSize: '0.68rem', color: '#9ca3af',
          alignSelf: isUser ? 'flex-end' : 'flex-start',
        }}>
          {message.ts
            ? new Date(message.ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
            : ''}
        </span>
      </div>
    </div>
  );
}
