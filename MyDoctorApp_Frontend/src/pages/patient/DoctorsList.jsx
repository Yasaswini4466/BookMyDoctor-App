import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiStar, FiBriefcase, FiArrowRight, FiFilter } from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import Avatar from '../../components/Avatar';
import doctorService from '../../services/doctorService';

const SORT_OPTIONS = [
  { value: 'name-asc',    label: 'Name: A → Z' },
  { value: 'fee-asc',     label: 'Fee: Low to High' },
  { value: 'fee-desc',    label: 'Fee: High to Low' },
  { value: 'rating-desc', label: 'Rating: High to Low' },
];

export default function DoctorsList() {
  const navigate = useNavigate();
  const [doctors, setDoctors]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [search, setSearch]     = useState('');
  const [specialty, setSpecialty] = useState('All');
  const [sortBy, setSortBy]     = useState('name-asc');

  const fetchDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorService.getAllDoctors();
      setDoctors(Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  /* Unique specialties derived from loaded data */
  const specialties = useMemo(() => {
    const set = new Set(doctors.map(d => d.speciality).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [doctors]);

  /* Filter → specialty → sort */
  const filtered = useMemo(() => {
    let list = [...doctors];

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(d =>
        d.doctorName?.toLowerCase().includes(q) ||
        d.speciality?.toLowerCase().includes(q) ||
        d.location?.toLowerCase().includes(q)
      );
    }

    if (specialty !== 'All') {
      list = list.filter(d => d.speciality === specialty);
    }

    switch (sortBy) {
      case 'name-asc':
        list.sort((a, b) => (a.doctorName || '').localeCompare(b.doctorName || ''));
        break;
      case 'fee-asc':
        list.sort((a, b) => (a.chargedPerVisit || 0) - (b.chargedPerVisit || 0));
        break;
      case 'fee-desc':
        list.sort((a, b) => (b.chargedPerVisit || 0) - (a.chargedPerVisit || 0));
        break;
      case 'rating-desc':
        list.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
        break;
      default:
        break;
    }

    return list;
  }, [doctors, search, specialty, sortBy]);

  if (loading) return <Loader text="Loading doctors..." />;
  if (error)   return <ErrorAlert message={error} onRetry={fetchDoctors} />;

  return (
    <div className="animate-fade-in">

      {/* Header row */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h4 style={{ fontWeight: 800, marginBottom: '0.15rem' }}>Find a Doctor</h4>
          <p style={{ color: 'var(--color-text-secondary)', margin: 0, fontSize: '0.92rem' }}>
            {filtered.length} doctor{filtered.length !== 1 ? 's' : ''} available
          </p>
        </div>

        {/* Sort selector */}
        <div className="d-flex align-items-center gap-2">
          <FiFilter size={15} color="var(--color-text-muted)" />
          <select
            className="form-select form-select-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort doctors"
            style={{
              fontSize: '0.85rem',
              borderColor: 'var(--color-border)',
              background: 'var(--color-bg)',
              color: 'var(--color-text)',
              minWidth: '170px',
            }}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Search bar */}
      <div className="mb-3" style={{ maxWidth: '440px' }}>
        <div className="input-group">
          <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
            <FiSearch size={16} color="var(--color-text-muted)" />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, specialty, or location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search doctors"
          />
        </div>
      </div>

      {/* Specialty filter pills */}
      {specialties.length > 2 && (
        <div
          className="d-flex gap-2 mb-4"
          style={{ overflowX: 'auto', paddingBottom: '4px', flexWrap: 'nowrap' }}
        >
          {specialties.map(sp => (
            <button
              key={sp}
              onClick={() => setSpecialty(sp)}
              style={{
                border: specialty === sp ? 'none' : '1.5px solid var(--color-border)',
                borderRadius: '20px',
                padding: '0.28rem 0.9rem',
                fontSize: '0.82rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                background: specialty === sp ? 'var(--color-primary)' : 'var(--color-bg)',
                color: specialty === sp ? '#fff' : 'var(--color-text-secondary)',
                transition: 'all 0.15s',
              }}
            >
              {sp}
            </button>
          ))}
        </div>
      )}

      {/* Doctor cards */}
      {filtered.length === 0 ? (
        <EmptyState icon="👨‍⚕️" title="No doctors found" description="Try a different search or filter." />
      ) : (
        <div className="row g-3 stagger-children">
          {filtered.map((doc) => (
            <div className="col-md-6 col-lg-4" key={doc.doctorId}>
              <div
                className="bmd-card h-100"
                style={{ cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s' }}
                onClick={() => navigate(`/patient/doctors/${doc.doctorId}`)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = '';
                  e.currentTarget.style.boxShadow = '';
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/patient/doctors/${doc.doctorId}`); }}
              >
                {/* Avatar + name */}
                <div className="d-flex align-items-center gap-3 mb-3">
                  <Avatar name={doc.doctorName} seed={doc.doctorId != null ? String(doc.doctorId) : undefined} role="doctor" size={48} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h6 className="mb-0" style={{ fontWeight: 700 }}>{doc.doctorName}</h6>
                    <small style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{doc.speciality}</small>
                  </div>
                  <FiArrowRight size={16} color="var(--color-text-muted)" />
                </div>

                {/* Meta row */}
                <div className="d-flex flex-wrap gap-3" style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
                  <span className="d-flex align-items-center gap-1">
                    <FiBriefcase size={13} />
                    {doc.location || 'N/A'}
                  </span>
                  <span className="d-flex align-items-center gap-1">
                    ₹{doc.chargedPerVisit || 0} / visit
                  </span>
                  {Number(doc.avgRating) > 0 && (
                    <span
                      className="d-flex align-items-center gap-1"
                      style={{ color: '#d97706', fontWeight: 700 }}
                    >
                      <FiStar size={13} fill="#d97706" stroke="#d97706" />
                      {Number(doc.avgRating).toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
