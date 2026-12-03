export function Spinner({ size = 20 }) {
  return (
    <span
      className="spinner"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );
}

export default function PageLoader({ label = "Loading…" }) {
  return (
    <div className="page-loader">
      <Spinner size={28} />
      <p>{label}</p>
    </div>
  );
}
