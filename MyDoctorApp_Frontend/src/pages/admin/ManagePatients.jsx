import { useState, useEffect } from 'react';
import { FiSearch, FiUsers, FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';
import Avatar from '../../components/Avatar';
import adminService from '../../services/adminService';
import { Modal as BsModal } from 'react-bootstrap';
import toast from 'react-hot-toast';

const EMPTY_FORM = { patientName: '', email: '', mobileNo: '', gender: '', age: '', bloodGroup: '', address: '' };

function PatientFormModal({ show, mode, initial, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(mode === 'edit' && initial ? { ...EMPTY_FORM, ...initial } : EMPTY_FORM);
  }, [show, mode, initial]);

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BsModal show={show} onHide={onClose} centered>
      <BsModal.Header closeButton>
        <BsModal.Title style={{ fontSize: '1.1rem', fontWeight: 700 }}>
          {mode === 'edit' ? 'Edit Patient' : 'Add Patient'}
        </BsModal.Title>
      </BsModal.Header>
      <form onSubmit={handleSubmit}>
        <BsModal.Body>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label">Full Name <span style={{ color: '#dc2626' }}>*</span></label>
              <input className="form-control" value={form.patientName} onChange={set('patientName')} required placeholder="Patient full name" />
            </div>
            <div className="col-md-6">
              <label className="form-label">Email <span style={{ color: '#dc2626' }}>*</span></label>
              <input type="email" className="form-control" value={form.email} onChange={set('email')} required placeholder="email@example.com" />
            </div>
            <div className="col-md-6">
              <label className="form-label">Mobile No</label>
              <input className="form-control" value={form.mobileNo} onChange={set('mobileNo')} placeholder="+91 XXXXX XXXXX" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Gender</label>
              <select className="form-select" value={form.gender} onChange={set('gender')}>
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Age</label>
              <input type="number" className="form-control" value={form.age} onChange={set('age')} min="0" max="150" placeholder="Age" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Blood Group</label>
              <select className="form-select" value={form.bloodGroup} onChange={set('bloodGroup')}>
                <option value="">Select</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label">Address</label>
              <textarea className="form-control" value={form.address} onChange={set('address')} rows={2} placeholder="Full address" />
            </div>
          </div>
        </BsModal.Body>
        <BsModal.Footer>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-primary-bmd btn-sm" disabled={saving}>
            {saving ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Add Patient'}
          </button>
        </BsModal.Footer>
      </form>
    </BsModal>
  );
}

export default function ManagePatients() {
  const [patients, setPatients] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [patientModal, setPatientModal] = useState({ show: false, mode: 'add', data: null });

  const fetchPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getAllPatients();
      setPatients(data);
      setFiltered(data);
    } catch {
      setError('Failed to load patients.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPatients(); }, []);

  useEffect(() => {
    if (!search.trim()) { setFiltered(patients); return; }
    const q = search.toLowerCase();
    setFiltered(patients.filter(p =>
      p.patientName?.toLowerCase().includes(q) || p.email?.toLowerCase().includes(q)
    ));
  }, [search, patients]);

  const handleDelete = async () => {
    try {
      await adminService.deletePatient(deleteId);
      toast.success('Patient deleted.');
      setDeleteId(null);
      fetchPatients();
    } catch {
      toast.error('Failed to delete patient.');
    }
  };

  const handleSave = async (form) => {
    try {
      if (patientModal.mode === 'edit') {
        await adminService.updatePatient({ ...form, patientId: patientModal.data?.patientId });
        toast.success('Patient updated.');
      } else {
        await adminService.addPatient(form);
        toast.success('Patient added.');
      }
      fetchPatients();
    } catch {
      toast.error(patientModal.mode === 'edit' ? 'Failed to update patient.' : 'Failed to add patient.');
      throw new Error('save failed');
    }
  };

  if (loading) return <Loader text="Loading patients..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchPatients} />;

  return (
    <div className="animate-fade-in">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h4 style={{ fontWeight: 800, marginBottom: '0.25rem' }}>Manage Patients</h4>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 0, fontSize: '0.95rem' }}>
            View, add, edit and remove patients
          </p>
        </div>
        <button
          className="btn btn-primary-bmd btn-ripple d-flex align-items-center gap-2"
          style={{ fontWeight: 600 }}
          onClick={() => setPatientModal({ show: true, mode: 'add', data: null })}
        >
          <FiPlus size={16} /> Add Patient
        </button>
      </div>

      <div className="mb-4" style={{ maxWidth: '400px' }}>
        <div className="input-group">
          <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
            <FiSearch size={16} color="var(--color-text-muted)" />
          </span>
          <input type="text" className="form-control" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<FiUsers size={48} />} title="No patients found" />
      ) : (
        <div className="bmd-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="bmd-table" style={{ margin: 0 }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Blood Group</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, idx) => (
                  <tr key={p.patientId}>
                    <td style={{ color: 'var(--color-text-muted)' }}>{idx + 1}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={p.patientName} seed={p.patientId != null ? String(p.patientId) : undefined} role="patient" gender={p.gender} size={34} />
                        <span style={{ fontWeight: 600 }}>{p.patientName}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--color-text-secondary)' }}>{p.email}</td>
                    <td>{p.mobileNo || '—'}</td>
                    <td>{p.gender || '—'}</td>
                    <td>{p.age || '—'}</td>
                    <td>{p.bloodGroup || '—'}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm d-flex align-items-center gap-1"
                          style={{ background: '#2563eb', color: '#fff', border: 'none', fontWeight: 600 }}
                          onClick={() => setPatientModal({ show: true, mode: 'edit', data: p })}
                        >
                          <FiEdit2 size={13} /> Edit
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1"
                          onClick={() => setDeleteId(p.patientId)}
                        >
                          <FiTrash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PatientFormModal
        show={patientModal.show}
        mode={patientModal.mode}
        initial={patientModal.data}
        onClose={() => setPatientModal({ show: false, mode: 'add', data: null })}
        onSave={handleSave}
      />

      <ConfirmModal
        show={!!deleteId}
        onHide={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Patient"
        message="Are you sure you want to delete this patient? All their appointments will also be affected."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
