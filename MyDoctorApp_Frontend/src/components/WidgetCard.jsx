import { useState, useEffect, useRef } from 'react';

function useCountUp(target, duration = 800) {
  const [count, setCount] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const n = typeof target === 'number' ? target : 0;
    if (n <= 0) { setCount(0); return; }
    const startTime = performance.now();
    const animate = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      setCount(Math.round(n * eased));
      if (p < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return count;
}

export default function WidgetCard({ icon, iconClass = 'primary', value, label, tooltip }) {
  const animated = useCountUp(typeof value === 'number' ? value : 0);
  const isZero = typeof value === 'number' ? value === 0 : !value;

  return (
    <div
      className={`widget-card${isZero ? ' widget-card-zero' : ''}`}
      data-tooltip={tooltip || undefined}
    >
      <div className={`widget-icon ${iconClass}`}>
        {icon}
      </div>
      <div className="widget-info">
        <h3>{typeof value === 'number' ? animated : value}</h3>
        <p>{label}</p>
      </div>
    </div>
  );
}
