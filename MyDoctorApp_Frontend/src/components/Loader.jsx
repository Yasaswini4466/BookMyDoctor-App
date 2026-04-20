export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5" role="status">
      <div
        className="spinner-border"
        style={{ color: 'var(--color-primary)', width: '2.5rem', height: '2.5rem' }}
      >
        <span className="visually-hidden">{text}</span>
      </div>
      <p className="mt-3 text-muted" style={{ fontSize: '0.9rem' }}>{text}</p>
    </div>
  );
}
