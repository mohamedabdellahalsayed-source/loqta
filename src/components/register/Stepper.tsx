export function Stepper({ total, current }: { total: number; current: number }) {
  return (
    <div
      className="stepper"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-valuetext={`الخطوة ${current} من ${total}`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`stepper__seg${i < current ? ' is-done' : ''}`} />
      ))}
    </div>
  );
}

