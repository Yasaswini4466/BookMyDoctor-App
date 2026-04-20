export default function SkeletonCards({ count = 4 }) {
  return (
    <div className="row g-3">
      {Array.from({ length: count }).map((_, i) => (
        <div className="col-md-6 col-lg-3" key={i}>
          <div className="skeleton skeleton-card" />
        </div>
      ))}
    </div>
  );
}
