import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  FiSearch, FiStar, FiMapPin, FiHome, FiCalendar,
  FiClock, FiX, FiChevronLeft, FiChevronRight, FiAward,
} from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import Avatar from '../../components/Avatar';
import doctorService from '../../services/doctorService';
import appointmentService from '../../services/appointmentService';
import toast from 'react-hot-toast';

const SPECIALITIES = [
  'All', 'Cardiology', 'Dermatology', 'Neurology', 'Orthopedics',
  'Pediatrics', 'Psychiatry', 'General Medicine', 'Gynecology', 'ENT',
];

const SPECIALTY_COLORS = {
  Cardiology: { bg: '#fee2e2', color: '#dc2626' },
  Neurology:  { bg: '#ede9fe', color: '#7c3aed' },
  Dermatology:{ bg: '#fef3c7', color: '#d97706' },
  Orthopedics:{ bg: '#dbeafe', color: '#1d4ed8' },
  Pediatrics: { bg: '#dcfce7', color: '#16a34a' },
  Ophthalmology:{ bg: '#fce7f3', color: '#be185d' },
  Psychiatry: { bg: '#f3e8ff', color: '#9333ea' },
  'General Medicine': { bg: '#f0fdf4', color: '#15803d' },
  Gynecology: { bg: '#fdf2f8', color: '#c026d3' },
  ENT:        { bg: '#fff7ed', color: '#ea580c' },
};

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:30',
  '13:30', '14:30', '15:30', '16:30', '17:30',
];

function fmtTime(t) {
  const [h, m] = t.split(':');
  const hour = parseInt(h, 10);
  return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
}

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
const DAY_ABBR = ['Su','Mo','Tu','We','Th','Fr','Sa'];

function MiniCalendar({ selectedDate, onSelect }) {
  const todayBase = new Date();
  todayBase.setHours(0, 0, 0, 0);

  const [viewYear, setViewYear] = useState(todayBase.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayBase.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  };

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-2">
        <button
          style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '2px 6px', color: 'var(--color-secondary)' }}
          onClick={prevMonth}
        >
          <FiChevronLeft size={15} />
        </button>
        <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-secondary)' }}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '2px 6px', color: 'var(--color-secondary)' }}
          onClick={nextMonth}
        >
          <FiChevronRight size={15} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 3 }}>
        {DAY_ABBR.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: '0.62rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>{d}</div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;
          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const cellDate = new Date(viewYear, viewMonth, day);
          const isPast = cellDate < todayBase;
          const isSelected = selectedDate === dateStr;
          const isToday = cellDate.getTime() === todayBase.getTime();
          return (
            <button
              key={dateStr}
              disabled={isPast}
              onClick={() => onSelect(dateStr)}
              style={{
                border: 'none',
                borderRadius: '50%',
                width: 26, height: 26,
                margin: 'auto',
                fontSize: '0.72rem',
                fontWeight: isSelected || isToday ? 700 : 400,
                cursor: isPast ? 'default' : 'pointer',
                background: isSelected
                  ? 'var(--color-primary)'
                  : isToday ? '#e0f2fe' : 'transparent',
                color: isSelected ? '#fff' : isPast ? '#ccc' : 'var(--color-secondary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 0.15s',
              }}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function BookAppointment() {
  const location = useLocation();
  const [doctors, setDoctors] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [speciality, setSpeciality] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [concerns, setConcerns] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  const fetchDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorService.getAllDoctors();
      setDoctors(data);
      setFiltered(data);
      if (location.state?.doctorId) {
        const pre = data.find(d => d.doctorId === location.state.doctorId);
        if (pre) setSelectedDoctor(pre);
        if (location.state.doctorName) setSearch(location.state.doctorName);
      }
    } catch {
      setError('Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  useEffect(() => {
    let result = doctors;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(d =>
        d.doctorName?.toLowerCase().includes(q) || d.speciality?.toLowerCase().includes(q)
      );
    }
    if (speciality !== 'All') {
      result = result.filter(d => d.speciality === speciality);
    }
    setFiltered(result);
  }, [search, speciality, doctors]);

  const handleBook = async () => {
    if (!selectedDate) { toast.error('Please select a date from the calendar.'); return; }
    if (!selectedTime) { toast.error('Please select a time slot.'); return; }
    if (!selectedDoctor) { toast.error('Please select a doctor.'); return; }
    setBookingLoading(true);
    try {
      await appointmentService.bookAppointment({
        doctorId: selectedDoctor.doctorId,
        date: selectedDate,
        time: selectedTime,
        concerns,
      });
      toast.success('Appointment booked successfully!');
      setSelectedDoctor(null);
      setSelectedDate('');
      setSelectedTime('');
      setConcerns('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book appointment.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <Loader text="Loading doctors..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchDoctors} />;

  return (
    <div className="animate-fade-in">
      {/* Page header */}
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>Book an Appointment</h4>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 0, fontSize: '0.95rem' }}>
          Pick a date &amp; time, then choose your doctor
        </p>
      </div>

      {/* 3-column layout */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>

        {/* LEFT: Calendar + Time Slots + Concerns */}
        <div style={{ width: 232, flexShrink: 0 }}>

          {/* Mini Calendar */}
          <div className="bmd-card mb-3" style={{ padding: '1rem' }}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <FiCalendar size={14} color="var(--color-primary)" />
              <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-secondary)' }}>Select Date</span>
            </div>
            <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
            {selectedDate && (
              <div style={{ marginTop: '0.6rem', padding: '0.3rem 0.5rem', background: '#f0fdfa', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)', textAlign: 'center' }}>
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
              </div>
            )}
          </div>

          {/* Time Slots */}
          <div className="bmd-card mb-3" style={{ padding: '1rem' }}>
            <div className="d-flex align-items-center gap-2 mb-2">
              <FiClock size={14} color="var(--color-primary)" />
              <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-secondary)' }}>Time Slot</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
              {TIME_SLOTS.map(slot => (
                <button
                  key={slot}
                  onClick={() => setSelectedTime(slot)}
                  style={{
                    border: selectedTime === slot ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    background: selectedTime === slot ? 'var(--color-primary)' : '#fff',
                    color: selectedTime === slot ? '#fff' : 'var(--color-secondary)',
                    fontSize: '0.72rem',
                    fontWeight: selectedTime === slot ? 700 : 500,
                    padding: '0.28rem 0.1rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    textAlign: 'center',
                  }}
                >
                  {fmtTime(slot)}
                </button>
              ))}
            </div>
          </div>

          {/* Concerns */}
          <div className="bmd-card" style={{ padding: '1rem' }}>
            <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-secondary)', display: 'block', marginBottom: '0.5rem' }}>
              Concerns <span style={{ fontWeight: 400, color: 'var(--color-text-muted)' }}>(optional)</span>
            </span>
            <textarea
              className="form-control shadow-none"
              rows={3}
              placeholder="Describe your symptoms..."
              value={concerns}
              onChange={e => setConcerns(e.target.value)}
              style={{ fontSize: '0.8rem', resize: 'none', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
            />
          </div>
        </div>

        {/* CENTER: Doctor cards */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Search + filter */}
          <div
            className="d-flex align-items-center gap-3 mb-3 p-3"
            style={{ background: '#fff', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)' }}
          >
            <FiSearch size={17} color="var(--color-text-muted)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              className="form-control border-0 p-0 shadow-none"
              placeholder="Search doctor or speciality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ fontSize: '0.9rem', background: 'transparent' }}
            />
            <select
              className="form-select border-0 p-0 shadow-none"
              value={speciality}
              onChange={(e) => setSpeciality(e.target.value)}
              style={{ width: 'auto', minWidth: 110, fontSize: '0.85rem', background: 'transparent', cursor: 'pointer', color: 'var(--color-text-secondary)' }}
            >
              {SPECIALITIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={<FiSearch size={48} />} title="No doctors found" description="Try adjusting your search or filter." />
          ) : (
            <div className="row g-3 stagger-children">
              {filtered.map((doc) => {
                const sc = SPECIALTY_COLORS[doc.speciality] || { bg: '#f3f4f6', color: '#374151' };
                const isActive = selectedDoctor?.doctorId === doc.doctorId;
                return (
                  <div className="col-sm-6 animate-slide-up" key={doc.doctorId}>
                    <div
                      className="bmd-card h-100"
                      style={{
                        padding: '1rem',
                        cursor: 'pointer',
                        border: isActive ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                        transition: 'border 0.18s, box-shadow 0.18s',
                        boxShadow: isActive ? '0 0 0 3px rgba(14,165,164,0.12)' : 'var(--shadow-sm)',
                      }}
                      onClick={() => setSelectedDoctor(isActive ? null : doc)}
                    >
                      <div className="d-flex align-items-center gap-3 mb-2">
                        <Avatar name={doc.doctorName} seed={doc.doctorId != null ? String(doc.doctorId) : undefined} role="doctor" size={44} />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {doc.doctorName}
                          </div>
                          <span style={{ display: 'inline-block', background: sc.bg, color: sc.color, padding: '1px 8px', borderRadius: 'var(--radius-full)', fontSize: '0.7rem', fontWeight: 600, marginTop: 2 }}>
                            {doc.speciality || 'General'}
                          </span>
                        </div>
                        <span className="d-flex align-items-center gap-1" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f59e0b', flexShrink: 0 }}>
                          <FiStar size={12} fill="#f59e0b" stroke="#f59e0b" />
                          {(4.0 + (doc.doctorId % 10) * 0.1).toFixed(1)}
                        </span>
                      </div>

                      <div className="d-flex flex-column gap-1 mb-2" style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)' }}>
                        {doc.hospitalName && (
                          <span className="d-flex align-items-center gap-2">
                            <FiHome size={12} style={{ flexShrink: 0 }} /> {doc.hospitalName}
                          </span>
                        )}
                        {doc.location && (
                          <span className="d-flex align-items-center gap-2">
                            <FiMapPin size={12} style={{ flexShrink: 0 }} /> {doc.location}
                          </span>
                        )}
                      </div>

                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-secondary)' }}>
                        {doc.chargedPerVisit ? `\u20B9${doc.chargedPerVisit} / visit` : 'Fee on request'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Doctor Detail Panel */}
        {selectedDoctor && (
          <div style={{ width: 290, flexShrink: 0, position: 'sticky', top: 80 }}>
            <div className="bmd-card" style={{ padding: '1.25rem', position: 'relative' }}>
              {/* Close */}
              <button
                style={{ position: 'absolute', top: 10, right: 10, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-text-muted)' }}
                onClick={() => setSelectedDoctor(null)}
              >
                <FiX size={17} />
              </button>

              {/* Avatar + name */}
              <div className="d-flex flex-column align-items-center mb-3">
                <Avatar name={selectedDoctor.doctorName} seed={selectedDoctor.doctorId != null ? String(selectedDoctor.doctorId) : undefined} role="doctor" size={68} fontSize={26} />
                <h6 style={{ fontWeight: 800, fontSize: '1rem', marginTop: '0.65rem', marginBottom: '0.2rem', textAlign: 'center', color: 'var(--color-secondary)' }}>
                  {selectedDoctor.doctorName}
                </h6>
                {(() => {
                  const sc2 = SPECIALTY_COLORS[selectedDoctor.speciality] || { bg: '#f3f4f6', color: '#374151' };
                  return (
                    <span style={{ background: sc2.bg, color: sc2.color, padding: '2px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.73rem', fontWeight: 600 }}>
                      {selectedDoctor.speciality || 'General'}
                    </span>
                  );
                })()}
              </div>

              {/* Info rows */}
              <div className="d-flex flex-column gap-2 mb-3" style={{ fontSize: '0.83rem' }}>
                {selectedDoctor.hospitalName && (
                  <div className="d-flex align-items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                    <FiHome size={13} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                    {selectedDoctor.hospitalName}
                  </div>
                )}
                {selectedDoctor.location && (
                  <div className="d-flex align-items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                    <FiMapPin size={13} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                    {selectedDoctor.location}
                  </div>
                )}
                {selectedDoctor.experience != null && (
                  <div className="d-flex align-items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                    <FiAward size={13} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                    {selectedDoctor.experience} yrs experience
                  </div>
                )}
                <div className="d-flex align-items-center gap-2" style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>
                  <FiCalendar size={13} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                  {selectedDoctor.chargedPerVisit ? `\u20B9${selectedDoctor.chargedPerVisit} / visit` : 'Fee on request'}
                </div>
              </div>

              {/* Booking summary */}
              <div style={{ background: '#f8fafc', borderRadius: 'var(--radius-md)', padding: '0.7rem 0.85rem', marginBottom: '1rem', fontSize: '0.81rem' }}>
                <div className="d-flex justify-content-between mb-1">
                  <span style={{ color: 'var(--color-text-muted)' }}>Date</span>
                  <span style={{ fontWeight: 700, color: selectedDate ? 'var(--color-secondary)' : '#bbb' }}>
                    {selectedDate
                      ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                      : '— not selected'}
                  </span>
                </div>
                <div className="d-flex justify-content-between">
                  <span style={{ color: 'var(--color-text-muted)' }}>Time</span>
                  <span style={{ fontWeight: 700, color: selectedTime ? 'var(--color-secondary)' : '#bbb' }}>
                    {selectedTime ? fmtTime(selectedTime) : '— not selected'}
                  </span>
                </div>
              </div>

              <button
                className="btn btn-primary-bmd btn-ripple w-100"
                style={{ fontWeight: 700, padding: '0.58rem 0' }}
                onClick={handleBook}
                disabled={bookingLoading}
              >
                {bookingLoading
                  ? <><span className="spinner-border spinner-border-sm me-2" />Booking...</>
                  : 'Book Appointment'}
              </button>

              {(!selectedDate || !selectedTime) && (
                <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: '0.45rem', marginBottom: 0 }}>
                  {!selectedDate ? 'Select a date on the calendar first' : 'Pick a time slot first'}
                </p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

