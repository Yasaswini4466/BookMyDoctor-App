import { useState } from 'react';
import { Modal as BsModal } from 'react-bootstrap';

export default function ConfirmModal({ show, onHide, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger', children }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
      onHide();
    }
  };

  const btnClass = variant === 'danger' ? 'btn-danger'
    : variant === 'success' ? 'btn-accent-bmd'
    : variant === 'warning' ? 'btn-warning'
    : 'btn-primary-bmd';

  return (
    <BsModal show={show} onHide={onHide} centered>
      <BsModal.Header closeButton>
        <BsModal.Title style={{ fontSize: '1.1rem', fontWeight: 700 }}>{title}</BsModal.Title>
      </BsModal.Header>
      <BsModal.Body>
        <p className="mb-0" style={{ color: 'var(--color-text-secondary)' }}>{message}</p>
        {children}
      </BsModal.Body>
      <BsModal.Footer>
        <button className="btn btn-outline-secondary btn-sm" onClick={onHide} disabled={loading}>
          Cancel
        </button>
        <button className={`btn ${btnClass} btn-sm`} onClick={handleConfirm} disabled={loading}>
          {loading ? 'Processing...' : confirmText}
        </button>
      </BsModal.Footer>
    </BsModal>
  );
}
