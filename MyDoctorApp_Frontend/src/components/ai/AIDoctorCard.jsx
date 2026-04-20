import { FiUser, FiMapPin, FiDollarSign, FiCalendar } from 'react-icons/fi';

/**
 * Doctor result card rendered inside the AI chat when the backend returns doctors.
 */
export default function AIDoctorCard({ doctor, onBook, onViewSlots }) {
  return (
    <div style={{
      border: '1.5px solid #e5e7eb',
      borderRadius: 12,
      padding: '12px 14px',
      marginBottom: 8,
      background: '#fff',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      transition: 'box-shadow 0.2s',
    }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 3px 12px rgba(14,165,164,0.15)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)'}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
        <div style={{
          width: 38, height: 38, borderRadius: '50%',
          background: 'linear-gradient(135deg,#0EA5A4,#3b82f6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', flexShrink: 0,
        }}>
          <FiUser size={16} />
        </div>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>
            Dr. {doctor.doctorName}
          </p>
          <p style={{ margin: 0, fontSize: '0.76rem', color: '#0EA5A4', fontWeight: 600 }}>
            {doctor.speciality}
          </p>
        </div>
        {doctor.available && (
          <span style={{
            marginLeft: 'auto', background: '#ecfdf5', color: '#059669',
            fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px', borderRadius: 20,
          }}>
            Available
          </span>
        )}
      </div>

      {/* Details */}
      <div style={{ fontSize: '0.78rem', color: '#6b7280', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span><FiMapPin size={11} style={{ marginRight: 4 }} />{doctor.hospitalName}, {doctor.location}</span>
        <span><FiDollarSign size={11} style={{ marginRight: 4 }} />₹{doctor.chargedPerVisit} per visit</span>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <button
          onClick={() => onViewSlots?.(doctor)}
          style={{
            flex: 1, padding: '6px 0', border: '1.5px solid #0EA5A4',
            borderRadius: 8, background: 'transparent', color: '#0EA5A4',
            fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f0fdfa'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
        >
          <FiCalendar size={12} style={{ marginRight: 4 }} />
          View Slots
        </button>
        <button
          onClick={() => onBook?.(doctor)}
          style={{
            flex: 1, padding: '6px 0', border: 'none',
            borderRadius: 8,
            background: 'linear-gradient(135deg,#0EA5A4,#3b82f6)',
            color: '#fff', fontSize: '0.78rem', fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
