import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX } from 'react-icons/fi';
import { Modal } from 'react-bootstrap';
import Loader from '../../components/Loader';
import ErrorAlert from '../../components/ErrorAlert';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';
import Avatar from '../../components/Avatar';
import doctorService from '../../services/doctorService';
import toast from 'react-hot-toast';

const EMPTY = { doctorName: '', email: '', mobileNo: '', speciality: '', location: '', hospitalName: '', chargedPerVisit: '', password: '' };

export default function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorService.getAllDoctors();
      setDoctors(data);
      setFiltered(data);
    } catch {
      setError('Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  useEffect(() => {
    if (!search.trim()) { setFiltered(doctors); return; }
    const q = search.toLowerCase();
    setFiltered(doctors.filter(d =>
      d.doctorName?.toLowerCase().includes(q) || d.speciality?.toLowerCase().includes(q) || d.email?.toLowerCase().includes(q)
    ));
  }, [search, doctors]);

  const openAdd = () => { setEditId(null); setForm(EMPTY); setFormErrors({}); setShowModal(true); };
  const openEdit = (doc) => {
    setEditId(doc.doctorId);
    setForm({
      doctorName: doc.doctorName || '', email: doc.email || '', mobileNo: doc.mobileNo || '',
      speciality: doc.speciality || '', location: doc.location || '', hospitalName: doc.hospitalName || '',
      chargedPerVisit: doc.chargedPerVisit || '', password: '',
    });
    setShowModal(true);
  };

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        const data = { ...form };
        if (!data.password) delete data.password;
        await doctorService.updateDoctor(editId, data);
        toast.success('Doctor updated.');
      } else {
        await doctorService.addDoctor(form);
        toast.success('Doctor added.');
      }
      setShowModal(false);
      fetchDoctors();
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || 'Failed to save doctor.';
      if (status === 409) {
        setFormErrors({ email: msg });
      }
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await doctorService.deleteDoctor(deleteId);
      toast.success('Doctor deleted.');
      fetchDoctors();
    } catch {
      toast.error('Failed to delete doctor.');
    }
  };

  if (loading) return <Loader text="Loading doctors..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchDoctors} />;

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <h4 className="mb-0" style={{ fontWeight: 700 }}>Manage Doctors</h4>
        <button className="btn btn-primary-bmd btn-ripple d-flex align-items-center gap-1" onClick={openAdd}>
          <FiPlus /> Add Doctor
        </button>
      </div>

      {/* Search */}
      <div className="mb-4" style={{ maxWidth: '400px' }}>
        <div className="input-group">
          <span className="input-group-text" style={{ background: 'var(--color-bg)', border: '1.5px solid var(--color-border)' }}>
            <FiSearch size={16} color="var(--color-text-muted)" />
          </span>
          <input type="text" className="form-control" placeholder="Search doctors..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="👨‍⚕️" title="No doctors found" description="Add a doctor or try a different search." />
      ) : (
        <div className="table-responsive">
          <table className="bmd-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Speciality</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => (
                <tr key={doc.doctorId}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <Avatar name={doc.doctorName} seed={doc.doctorId != null ? String(doc.doctorId) : undefined} role="doctor" size={36} />
                      <span style={{ fontWeight: 600 }}>{doc.doctorName}</span>
                    </div>
                  </td>
                  <td>{doc.speciality}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{doc.email}</td>
                  <td>
                    <div className="d-flex gap-2">
                      <button className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1" onClick={() => openEdit(doc)}>
                        <FiEdit2 size={14} /> Edit
                      </button>
                      <button className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1" onClick={() => setDeleteId(doc.doctorId)}>
                        <FiTrash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            {editId ? 'Edit Doctor' : 'Add Doctor'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSave} id="doctor-form">
            <div className="mb-3">
              <label className="form-label">Doctor Name</label>
              <input name="doctorName" type="text" className="form-control" value={form.doctorName} onChange={handleFormChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input name="email" type="email" className={`form-control ${formErrors.email ? 'is-invalid' : ''}`} value={form.email} onChange={(e) => { handleFormChange(e); setFormErrors((prev) => ({ ...prev, email: '' })); }} required />
              {formErrors.email && <div className="invalid-feedback">{formErrors.email}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Mobile No</label>
              <input name="mobileNo" type="tel" className="form-control" value={form.mobileNo} onChange={handleFormChange} required placeholder="10 digits" />
            </div>
            <div className="mb-3">
              <label className="form-label">Speciality</label>
              <input name="speciality" type="text" className="form-control" value={form.speciality} onChange={handleFormChange} required />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-6">
                <label className="form-label">Location</label>
                <input name="location" type="text" className="form-control" value={form.location} onChange={handleFormChange} required />
              </div>
              <div className="col-6">
                <label className="form-label">Hospital Name</label>
                <input name="hospitalName" type="text" className="form-control" value={form.hospitalName} onChange={handleFormChange} required />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label">Charged Per Visit (₹)</label>
              <input name="chargedPerVisit" type="number" className="form-control" value={form.chargedPerVisit} onChange={handleFormChange} min="1" required />
            </div>
            {!editId && (
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input name="password" type="password" className="form-control" value={form.password} onChange={handleFormChange} required autoComplete="new-password" />
              </div>
            )}
          </form>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
          <button type="submit" form="doctor-form" className="btn btn-primary-bmd btn-sm" disabled={saving}>
            {saving ? 'Saving...' : (editId ? 'Update' : 'Add Doctor')}
          </button>
        </Modal.Footer>
      </Modal>

      <ConfirmModal
        show={!!deleteId}
        onHide={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Doctor"
        message="Are you sure you want to delete this doctor? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
