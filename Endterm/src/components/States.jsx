import { Link } from "react-router-dom";

/** Reusable error / empty / loading placeholders used across every page. */

export function ErrorState({ title = "Something went wrong", message, onRetry, children }) {
  return (
    <div className="state state-error" role="alert">
      <span className="state-icon" aria-hidden="true">!</span>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      <div className="state-actions">
        {onRetry && (
          <button type="button" className="btn" onClick={onRetry}>
            Try again
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ title, message, actionLabel, actionTo, onAction, icon = "∅" }) {
  return (
    <div className="state state-empty">
      <span className="state-icon" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {actionTo && (
        <Link className="btn btn-primary" to={actionTo}>
          {actionLabel}
        </Link>
      )}
      {onAction && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="recipe-grid" aria-busy="true" aria-label="Loading recipes">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-art" />
          <div className="skeleton-line wide" />
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}
