import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiStar, FiMapPin, FiPhone, FiMail, FiDollarSign,
  FiCalendar, FiHome, FiActivity, FiMessageSquare, FiArrowLeft,
} from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import Avatar from '../../components/Avatar';
import doctorService from '../../services/doctorService';
import appointmentService from '../../services/appointmentService';
import toast from 'react-hot-toast';

/* ── star renderer ──────────────────────────────────────── */
function Stars({ rating }) {
  const r = Math.round((rating || 0) * 2) / 2; // round to 0.5
  return (
    <div className="d-flex align-items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <FiStar
          key={i}
          size={18}
          fill={i <= Math.floor(r) ? '#eab308' : i - 0.5 === r ? '#eab308' : 'none'}
          stroke={i <= r ? '#eab308' : '#cbd5e1'}
        />
      ))}
      <span style={{ fontWeight: 600, marginLeft: 4, fontSize: '0.95rem' }}>
        {rating ? rating.toFixed(1) : 'N/A'}
      </span>
    </div>
  );
}

/* ── info row ───────────────────────────────────────────── */
function InfoItem({ icon, label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="d-flex align-items-start gap-3 py-2">
      <div style={{
        width: 38, height: 38, borderRadius: '10px', background: 'var(--color-bg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>{label}</div>
        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{value}</div>
      </div>
    </div>
  );
}

export default function DoctorDetail() {
  const { doctorId } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // booking state
  const [bookingDate, setBookingDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showBooking, setShowBooking] = useState(false);

  const fetchDoctor = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorService.getDoctorDetail(doctorId);
      setDoctor(data);
    } catch {
      // fallback to basic endpoint
      try {
        const data = await doctorService.getDoctorById(doctorId);
        setDoctor(data);
      } catch {
        setError('Failed to load doctor details.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctor(); }, [doctorId]);

  const handleBook = async () => {
    if (!bookingDate) {
      toast.error('Please select a date.');
      return;
    }
    setBookingLoading(true);
    try {
      await appointmentService.bookAppointment({
        doctorId: parseInt(doctorId, 10),
        date: bookingDate,
      });
      toast.success('Appointment booked successfully!');
      setShowBooking(false);
      setBookingDate('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book appointment.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <Loader text="Loading doctor details..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchDoctor} />;
  if (!doctor) return null;

  const name = doctor.doctorName || doctor.name || 'Doctor';
  const availability = doctor.availabilityDates || [];

  return (
    <div className="animate-fade-in">
      {/* ── Back button ──────────────────────────────────── */}
      <button
        className="btn btn-link p-0 mb-3 d-flex align-items-center gap-1"
        style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft size={16} /> Back to Doctors
      </button>

      {/* ── Profile Header ───────────────────────────────── */}
      <div className="bmd-card mb-4">
        <div className="d-flex flex-column flex-md-row align-items-center gap-4">
          {/* Avatar */}
          <Avatar name={name} seed={doctorId} role="doctor" size={100} fontSize={38} style={{ boxShadow: '0 8px 24px rgba(14,165,164,0.25)' }} />

          <div className="flex-grow-1 text-center text-md-start">
            <h3 style={{ fontWeight: 700, margin: '0 0 4px 0' }}>{name}</h3>
            <span style={{
              display: 'inline-block', padding: '4px 16px', borderRadius: '20px',
              fontSize: '0.82rem', fontWeight: 600,
              background: 'rgba(5,150,105,0.1)', color: '#059669',
            }}>
              {doctor.speciality}
            </span>

            {/* Rating + Feedbacks */}
            <div className="d-flex flex-wrap align-items-center gap-3 mt-3">
              <Stars rating={doctor.averageRating} />
              {doctor.totalFeedbacks != null && (
                <span className="d-flex align-items-center gap-1" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                  <FiMessageSquare size={14} /> {doctor.totalFeedbacks} review{doctor.totalFeedbacks !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>

          {/* Book button (desktop) */}
          <div className="d-none d-md-block">
            {!showBooking ? (
              <button
                className="btn btn-primary-bmd btn-ripple d-flex align-items-center gap-2"
                onClick={() => setShowBooking(true)}
              >
                <FiCalendar size={16} /> Book Appointment
              </button>
            ) : (
              <div style={{ minWidth: 220 }}>
                <input
                  type="date"
                  className="form-control form-control-sm mb-2"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
                <div className="d-flex gap-2">
                  <button className="btn btn-accent-bmd btn-sm flex-fill" onClick={handleBook} disabled={bookingLoading}>
                    {bookingLoading ? 'Booking...' : 'Confirm'}
                  </button>
                  <button className="btn btn-outline-secondary btn-sm" onClick={() => { setShowBooking(false); setBookingDate(''); }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* ── Details Card ────────────────────────────────── */}
        <div className="col-lg-7">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Professional Details</h6>
            <div style={{ borderTop: '1px solid var(--color-border)' }}>
              <InfoItem icon={<FiActivity size={16} color="#7c3aed" />} label="Speciality" value={doctor.speciality} />
              <InfoItem icon={<FiHome size={16} color="#d97706" />} label="Hospital" value={doctor.hospitalName} />
              <InfoItem icon={<FiMapPin size={16} color="#059669" />} label="Location" value={doctor.location} />
              <InfoItem icon={<FiDollarSign size={16} color="#2563eb" />} label="Consultation Fee" value={doctor.chargedPerVisit ? `₹${doctor.chargedPerVisit}` : null} />
              <InfoItem icon={<FiPhone size={16} color="#0891b2" />} label="Contact" value={doctor.mobileNo} />
              <InfoItem icon={<FiMail size={16} color="#dc2626" />} label="Email" value={doctor.email} />
            </div>
          </div>
        </div>

        {/* ── Availability Card ───────────────────────────── */}
        <div className="col-lg-5">
          <div className="bmd-card h-100">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>
              <FiCalendar size={16} style={{ marginRight: 6, verticalAlign: '-2px' }} />
              Availability Schedule
            </h6>

            {availability.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                No availability slots published yet.
              </p>
            ) : (
              <div style={{ borderTop: '1px solid var(--color-border)' }}>
                {availability.map((slot, idx) => (
                  <div key={slot.availabilityId || idx} className="d-flex align-items-center gap-3 py-2"
                    style={{ borderBottom: idx < availability.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '10px',
                      background: '#059669' + '14', color: '#059669',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <FiCalendar size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        {new Date(slot.fromDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        {' — '}
                        {new Date(slot.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </div>
                      {slot.timings && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{slot.timings}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Book button (mobile) ─────────────────────────── */}
      <div className="d-md-none mt-4">
        {!showBooking ? (
          <button
            className="btn btn-primary-bmd btn-ripple w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={() => setShowBooking(true)}
          >
            <FiCalendar size={16} /> Book Appointment
          </button>
        ) : (
          <div className="bmd-card">
            <h6 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Select Date</h6>
            <input
              type="date"
              className="form-control mb-3"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
            <div className="d-flex gap-2">
              <button className="btn btn-accent-bmd flex-fill" onClick={handleBook} disabled={bookingLoading}>
                {bookingLoading ? 'Booking...' : 'Confirm Booking'}
              </button>
              <button className="btn btn-outline-secondary" onClick={() => { setShowBooking(false); setBookingDate(''); }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
