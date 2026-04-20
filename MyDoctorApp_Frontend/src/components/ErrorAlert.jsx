import { FiAlertCircle } from 'react-icons/fi';

export default function ErrorAlert({ message = 'Something went wrong. Please try again.', onRetry }) {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center py-5"
      role="alert"
    >
      <FiAlertCircle size={48} style={{ color: 'var(--color-rejected)', marginBottom: '1rem', opacity: 0.7 }} />
      <p className="mb-3" style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
        {message}
      </p>
      {onRetry && (
        <button className="btn btn-primary-bmd btn-sm" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}
