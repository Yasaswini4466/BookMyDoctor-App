import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import {
  FiShield, FiCalendar, FiHeadphones, FiClock,
  FiUserPlus, FiSearch, FiBookOpen, FiHeart,
  FiStar, FiMail, FiPhone, FiMapPin, FiBell, FiCheckCircle,
  FiArrowRight,
} from 'react-icons/fi';

const DOCTORS = [
  { name: 'Dr. Priya Sharma', specialty: 'Cardiology', experience: 15, patients: '1.2k', rating: 4.9, img: 'https://randomuser.me/api/portraits/women/44.jpg' },
  { name: 'Dr. Rajesh Menon', specialty: 'Neurology', experience: 10, patients: '980', rating: 4.8, img: 'https://randomuser.me/api/portraits/men/32.jpg' },
  { name: 'Dr. Anitha Reddy', specialty: 'Dermatology', experience: 8, patients: '1.4k', rating: 4.8, img: 'https://randomuser.me/api/portraits/women/68.jpg' },
  { name: 'Dr. Arjun Patel', specialty: 'Orthopedics', experience: 12, patients: '760', rating: 4.7, img: 'https://randomuser.me/api/portraits/men/45.jpg' },
  { name: 'Dr. Kavitha Nair', specialty: 'Pediatrics', experience: 14, patients: '2.1k', rating: 4.9, img: 'https://randomuser.me/api/portraits/women/52.jpg' },
  { name: 'Dr. Vikram Singh', specialty: 'Ophthalmology', experience: 9, patients: '890', rating: 4.8, img: 'https://randomuser.me/api/portraits/men/67.jpg' },
];

const SPECIALTY_COLORS = {
  Cardiology: '#fee2e2',
  Neurology: '#ede9fe',
  Dermatology: '#fef3c7',
  Orthopedics: '#dbeafe',
  Pediatrics: '#dcfce7',
  Ophthalmology: '#fce7f3',
};

const SPECIALTY_TEXT = {
  Cardiology: '#dc2626',
  Neurology: '#7c3aed',
  Dermatology: '#d97706',
  Orthopedics: '#1d4ed8',
  Pediatrics: '#16a34a',
  Ophthalmology: '#be185d',
};

const WHY_CHOOSE = [
  { icon: <FiShield size={24} />, title: 'Trusted Doctors', desc: 'All doctors are verified professionals with proven track records and patient reviews.' },
  { icon: <FiCalendar size={24} />, title: 'Secure Booking', desc: 'Your data is encrypted and appointment bookings are kept completely private.' },
  { icon: <FiHeadphones size={24} />, title: '24/7 Support', desc: 'Our support team is available around the clock to help you with any issues.' },
  { icon: <FiClock size={24} />, title: 'Fast Scheduling', desc: 'Book appointments in seconds with our streamlined intelligent scheduling system.' },
  { icon: <FiHeart size={24} />, title: 'Patient-Centered Care', desc: 'We put patients first, personalizing care journeys and health outcomes in mind.' },
  { icon: <FiBell size={24} />, title: 'Smart Reminders', desc: 'Never miss an appointment with our automated and customizable reminder system.' },
];

const HOW_IT_WORKS = [
  { step: 1, icon: <FiUserPlus size={28} />, title: 'Register', desc: 'Create your free account in under a minute with just your email.' },
  { step: 2, icon: <FiSearch size={28} />, title: 'Choose Doctor', desc: 'Browse specialists by expertise, rating, and real-time availability.' },
  { step: 3, icon: <FiBookOpen size={28} />, title: 'Book Appointment', desc: 'Pick a date and time that works best for you, entirely online.' },
  { step: 4, icon: <FiHeart size={28} />, title: 'Get Treatment', desc: 'Visit the doctor and receive quality, personalised healthcare.' },
];

const ABOUT_STATS = [
  { value: '5+', label: 'Years of trusted healthcare service' },
  { value: '10K+', label: 'Patients served' },
  { value: '500+', label: 'Certified Doctors' },
  { value: '50+', label: 'Specializations' },
  { value: '99%', label: 'Satisfaction Rate' },
];

const ABOUT_POINTS = [
  'Trusted with millions of records, accessible to everyone.',
  'Partnered with 500+ verified hospitals and clinics nationwide.',
  'AI-powered systems matching for personalised recommendations.',
  'Transparent pricing across all doctors with zero hidden charges.',
];

const TESTIMONIALS = [
  { name: 'Sarah Johnson', role: 'Patient', rating: 5, text: 'BookMyDoctor made it so easy to find a great cardiologist. The booking process was seamless and the doctor was excellent!' },
  { name: 'Michael Chen', role: 'Patient', rating: 5, text: 'I love how I can manage all my family appointments in one place. The reminders are very helpful and the interface is clean.' },
  { name: 'Priya Sharma', role: 'Patient', rating: 4, text: 'Fast, reliable, and trustworthy. I have been using BookMyDoctor for over a year and it has been consistently great.' },
];

const AVATAR_COLORS = ['#0EA5A4', '#7c3aed', '#d97706'];

export default function LandingPage() {
  return (
    <div style={{ background: 'var(--color-bg)' }}>
      <Navbar />

      {/* HERO */}
      <section
        style={{
          background: 'linear-gradient(135deg, #f0fdfa 0%, #ecfdf5 50%, #f8fafc 100%)',
          paddingTop: '5.5rem',
          paddingBottom: '5rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* decorative blobs */}
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: 360, height: 360, borderRadius: '50%', background: 'rgba(14,165,164,0.07)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: 260, height: 260, borderRadius: '50%', background: 'rgba(34,197,94,0.06)', pointerEvents: 'none' }} />

        <div className="container">
          <div className="row align-items-center g-5">

            {/* ── LEFT COLUMN ── */}
            <div className="col-lg-6 animate-fade-in">

              {/* badge */}
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: 'var(--color-primary-bg)', color: 'var(--color-primary)',
                padding: '6px 16px', borderRadius: 'var(--radius-full)',
                fontWeight: 600, fontSize: '0.82rem', marginBottom: '1.4rem',
                border: '1px solid rgba(14,165,164,0.2)',
              }}>
                <FiShield size={13} /> #1 Trusted Healthcare Platform
              </span>

              {/* headline */}
              <h1 style={{ fontSize: 'clamp(2.1rem, 5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.12, marginBottom: '1.2rem', color: '#0f172a' }}>
                Expert Care,{' '}
                <span style={{ color: 'var(--color-accent)' }}>Just a</span>
                <br />
                <span style={{ color: 'var(--color-primary)' }}>Click Away</span>
              </h1>

              <p style={{ fontSize: '1.05rem', color: 'var(--color-text-secondary)', maxWidth: '500px', marginBottom: '2rem', lineHeight: 1.75 }}>
                Book trusted doctors, manage appointments, and receive care — all in one place. Join thousands of patients who trust BookMyDoctor for their healthcare needs.
              </p>

              {/* CTAs */}
              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link
                  to="/register"
                  className="btn btn-primary-bmd btn-ripple d-flex align-items-center gap-2 px-4 py-2"
                  style={{ fontSize: '0.95rem', fontWeight: 600 }}
                >
                  Book Appointment <FiArrowRight size={16} />
                </Link>
                <Link
                  to="/login"
                  className="btn btn-outline-bmd px-4 py-2"
                  style={{ fontSize: '0.95rem', fontWeight: 600 }}
                >
                  Learn More
                </Link>
              </div>

              {/* stats */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginTop: '0.5rem' }}>
                {[
                  { value: '10,000+', label: 'Happy Patients' },
                  { value: '500+', label: 'Verified Doctors' },
                  { value: '4.9', label: 'User Rating', star: true },
                ].map((s) => (
                  <div key={s.label}>
                    <div style={{ fontWeight: 800, fontSize: '1.45rem', color: '#0f172a', lineHeight: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {s.value}
                      {s.star && <FiStar size={16} fill="#eab308" stroke="#eab308" style={{ marginLeft: 2 }} />}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 3 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── RIGHT COLUMN — doctor image card ── */}
            <div
              className="col-lg-6 d-flex justify-content-center animate-fade-in"
              style={{ animationDelay: '150ms' }}
            >
              <div style={{ position: 'relative', width: 380, maxWidth: '100%' }}>

                {/* main card */}
                <div style={{
                  background: 'linear-gradient(145deg, #b2e8e8 0%, #c7f0dc 100%)',
                  borderRadius: 28,
                  overflow: 'hidden',
                  boxShadow: '0 24px 60px rgba(14,165,164,0.18)',
                  height: 420,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                }}>
                  <img
                    src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&q=80&auto=format&fit=crop&crop=top"
                    alt="Doctor"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'top center',
                      display: 'block',
                    }}
                  />
                </div>

                {/* floating badge — top left: 24/7 Support */}
                <div style={{
                  position: 'absolute',
                  top: 24,
                  left: -16,
                  background: '#fff',
                  borderRadius: 14,
                  padding: '10px 16px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  minWidth: 130,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: 'var(--color-primary-bg)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--color-primary)', flexShrink: 0,
                  }}>
                    <FiClock size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', lineHeight: 1 }}>24/7</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: 2 }}>Support</div>
                  </div>
                </div>

                {/* floating badge — bottom right: Verified Doctors */}
                <div style={{
                  position: 'absolute',
                  bottom: 28,
                  right: -16,
                  background: '#fff',
                  borderRadius: 14,
                  padding: '10px 16px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  minWidth: 140,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: 'rgba(220,252,231,1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#16a34a', flexShrink: 0,
                  }}>
                    <FiShield size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', lineHeight: 1 }}>Verified</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: 2 }}>Doctors</div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* MEET OUR EXPERT DOCTORS */}
      <section id="features" style={{ padding: '5rem 0', background: 'var(--color-bg-white)' }}>
        <div className="container">
          <p style={{ textAlign: 'center', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.875rem', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Our Specialties
          </p>
          <h2 className="section-title">
            Meet Our <span style={{ color: 'var(--color-primary)' }}>Expert</span> Doctors
          </h2>
          <p className="section-subtitle">
            Our team of highly qualified specialists are dedicated to providing you with the best healthcare experience
          </p>

          <div className="row g-4">
            {DOCTORS.map((doc, i) => (
              <div className="col-md-6 col-lg-4 animate-slide-up" key={i}>
                <div className="bmd-card h-100 text-center" style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{ background: 'linear-gradient(135deg, #f0fdfa 0%, #ecfdf5 100%)', padding: '1.5rem 1.5rem 0', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 12, right: 12, background: '#fff', borderRadius: 'var(--radius-full)', padding: '3px 10px', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', fontWeight: 700 }}>
                      <FiStar size={11} fill="#eab308" stroke="#eab308" /> {doc.rating}
                    </div>
                    <img
                      src={doc.img}
                      alt={doc.name}
                      style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '4px solid #fff', boxShadow: 'var(--shadow-md)' }}
                    />
                  </div>

                  <div style={{ padding: '1rem 1.25rem 1.25rem' }}>
                    <span style={{
                      display: 'inline-block',
                      background: SPECIALTY_COLORS[doc.specialty] || '#f3f4f6',
                      color: SPECIALTY_TEXT[doc.specialty] || '#374151',
                      padding: '3px 12px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      marginBottom: '0.5rem',
                    }}>
                      {doc.specialty}
                    </span>

                    <h6 style={{ fontWeight: 700, marginBottom: '0.25rem', fontSize: '1rem' }}>{doc.name}</h6>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '0.75rem' }}>
                      Exp: {doc.experience} yrs &nbsp;|&nbsp; {doc.patients} patients
                    </p>

                    <Link
                      to="/login"
                      className="btn btn-outline-bmd btn-sm w-100"
                      style={{ fontSize: '0.82rem', padding: '0.45rem 1rem' }}
                    >
                      Book Appointment
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-4">
            <Link to="/login" className="btn btn-outline-bmd px-4">
              View All Specialists
            </Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section id="why-choose-us" style={{ padding: '5rem 0', background: 'var(--color-bg)' }}>
        <div className="container">
          <p style={{ textAlign: 'center', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.875rem', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Why Choose Us
          </p>
          <h2 className="section-title">
            Experience Healthcare the Way It Should Be
          </h2>
          <p className="section-subtitle">
            We combine technology with trust to make your healthcare journey seamless, secure, and stress-free.
          </p>

          <div className="row g-4">
            {WHY_CHOOSE.map((item, i) => (
              <div className="col-md-6 col-lg-4 animate-slide-up" key={i}>
                <div className="bmd-card h-100" style={{ padding: '1.75rem' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 'var(--radius-md)', background: 'var(--color-primary-bg)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                    {item.icon}
                  </div>
                  <h5 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.5rem' }}>{item.title}</h5>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: 0, lineHeight: 1.7 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{ padding: '5rem 0', background: 'var(--color-bg-white)' }}>
        <div className="container">
          <p style={{ textAlign: 'center', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.875rem', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            How It Works
          </p>
          <h2 className="section-title">Four Simple Steps to Quality Healthcare</h2>
          <p className="section-subtitle">
            Getting the care you need has never been easier. Here is how BookMyDoctor works.
          </p>

          <div className="row g-4">
            {HOW_IT_WORKS.map((item, i) => (
              <div className="col-md-6 col-lg-3 animate-slide-up" key={i}>
                <div className="bmd-card h-100 text-center" style={{ padding: '2rem 1.5rem' }}>
                  <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1.25rem' }}>
                    <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--color-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.icon}
                    </div>
                    <span style={{ position: 'absolute', top: -6, right: -6, background: 'var(--color-accent)', color: '#fff', width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, border: '2px solid var(--color-bg-white)' }}>
                      {item.step}
                    </span>
                  </div>
                  <h5 style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '1rem' }}>{item.title}</h5>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: 0, lineHeight: 1.7 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT / BUILDING TRUST */}
      <section id="about" style={{ padding: '5rem 0', background: 'var(--color-bg)' }}>
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5 animate-fade-in">
              <div style={{ background: 'linear-gradient(135deg, var(--color-secondary) 0%, #1e293b 100%)', borderRadius: 'var(--radius-xl)', padding: '2.5rem', color: '#fff' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.25rem', color: 'var(--color-primary-light)' }}>5+</div>
                <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', marginBottom: '2rem' }}>Years of trusted healthcare service</div>

                <div className="row g-3">
                  {ABOUT_STATS.slice(1).map((s) => (
                    <div className="col-6" key={s.label}>
                      <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                        <div style={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--color-primary-light)' }}>{s.value}</div>
                        <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.55)', marginTop: '2px' }}>{s.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-lg-7 animate-fade-in" style={{ animationDelay: '100ms' }}>
              <p style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.875rem', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                About Us
              </p>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.2 }}>
                Building Trust Through Better Healthcare
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                BookMyDoctor was built on a simple belief - everyone deserves easy access to quality healthcare. We connect patients with verified, experienced doctors and make the entire booking process effortless.
              </p>

              <div className="d-flex flex-column gap-3">
                {ABOUT_POINTS.map((point, i) => (
                  <div key={i} className="d-flex align-items-start gap-3">
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(14,165,164,0.12)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                      <FiCheckCircle size={13} />
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{point}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" style={{ padding: '5rem 0', background: 'var(--color-bg-white)' }}>
        <div className="container">
          <p style={{ textAlign: 'center', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.875rem', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Testimonials
          </p>
          <h2 className="section-title">What Our Patients Say</h2>
          <p className="section-subtitle">Trusted by thousands of patients across the country</p>

          <div className="row g-4">
            {TESTIMONIALS.map((t, i) => (
              <div className="col-md-4 animate-slide-up" key={i}>
                <div className="bmd-card h-100" style={{ padding: '1.75rem' }}>
                  <div className="d-flex gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <FiStar key={s} size={16} fill={s < t.rating ? '#eab308' : 'none'} stroke={s < t.rating ? '#eab308' : '#cbd5e1'} />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.75, marginBottom: '1.25rem' }}>
                    "{t.text}"
                  </p>
                  <div className="d-flex align-items-center gap-3">
                    <div style={{ width: 42, height: 42, borderRadius: '50%', background: AVATAR_COLORS[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>
                      {t.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-secondary)' }}>{t.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{t.role}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section style={{ padding: '4.5rem 0', background: 'linear-gradient(135deg, var(--color-secondary) 0%, #1e293b 60%, #0c2b2b 100%)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: 250, height: 250, borderRadius: '50%', background: 'rgba(14,165,164,0.1)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-40px', left: '30%', width: 180, height: 180, borderRadius: '50%', background: 'rgba(34,197,94,0.08)', pointerEvents: 'none' }} />
        <div className="container text-center" style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ color: '#fff', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', marginBottom: '0.75rem' }}>
            Ready to Take Control of Your Health?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '1rem', maxWidth: '520px', margin: '0 auto 2rem' }}>
            Join thousands of patients who have already discovered a better way to manage their healthcare. Sign up today - it is free.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <Link to="/register" className="btn btn-primary-bmd btn-ripple d-inline-flex align-items-center gap-2 px-4 py-2" style={{ fontSize: '0.95rem' }}>
              Get Started Free <FiArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn d-inline-flex align-items-center gap-2 px-4 py-2" style={{ fontSize: '0.95rem', background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: '#0b1120', color: 'rgba(255,255,255,0.6)', padding: '3.5rem 0 1.5rem' }}>
        <div className="container">
          <div className="row g-4 mb-4">
            <div className="col-md-5">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '1.5rem' }}>&#x1F48A;</span>
                <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.15rem' }}>
                  Book<span style={{ color: 'var(--color-primary-light)' }}>My</span>Doctor
                </span>
              </div>
              <p style={{ fontSize: '0.875rem', lineHeight: 1.75, maxWidth: '300px' }}>
                Your trusted partner in healthcare. We connect patients with verified doctors for seamless appointment booking.
              </p>
            </div>
            <div className="col-md-3">
              <h6 style={{ color: '#fff', fontWeight: 700, marginBottom: '1rem', fontSize: '0.9rem' }}>Quick Links</h6>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {[
                  { label: 'Home', to: '/' },
                  { label: 'Features', to: '/' },
                  { label: 'Login', to: '/login' },
                  { label: 'Register', to: '/register' },
                  { label: 'Privacy Policy', to: '/' },
                  { label: 'Terms of Service', to: '/' },
                ].map((l) => (
                  <li key={l.label} style={{ marginBottom: '0.45rem' }}>
                    <Link to={l.to} style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.875rem' }}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-md-4">
              <h6 style={{ color: '#fff', fontWeight: 700, marginBottom: '1rem', fontSize: '0.9rem' }}>Contact Us</h6>
              <div className="d-flex flex-column gap-2" style={{ fontSize: '0.875rem' }}>
                <span className="d-flex align-items-center gap-2"><FiMail size={14} /> support@bookmydoctor.com</span>
                <span className="d-flex align-items-center gap-2"><FiPhone size={14} /> +1 (800) 123-4567</span>
                <span className="d-flex align-items-center gap-2"><FiMapPin size={14} /> 123 Health St, Medical City</span>
              </div>
            </div>
          </div>
          <hr style={{ borderColor: 'rgba(255,255,255,0.08)', margin: '1.5rem 0' }} />
          <p className="text-center mb-0" style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.3)' }}>
            &copy; {new Date().getFullYear()} BookMyDoctor. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}