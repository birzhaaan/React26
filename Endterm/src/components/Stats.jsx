import { Link } from "react-router-dom";

export function StatCard({ label, value, unit, hint, tone = "" }) {
  return (
    <div className={`stat-card ${tone}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">
        {value}
        {unit && <small>{unit}</small>}
      </strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}

/**
 * Horizontal bar breakdown. Each row links into the catalogue pre-filtered by
 * that value, which is the dashboard's "interactive navigation to relevant
 * records".
 */
export function Breakdown({ title, items, linkKey, emptyMessage, max: providedMax }) {
  const max = providedMax ?? Math.max(1, ...items.map((item) => item.count));

  return (
    <section className="panel breakdown">
      <header className="panel-head">
        <h3>{title}</h3>
        <span className="muted">
          {items.length} {items.length === 1 ? "group" : "groups"}
        </span>
      </header>

      {items.length === 0 ? (
        <p className="muted pad">{emptyMessage}</p>
      ) : (
        <ul className="bars">
          {items.slice(0, 8).map((item) => (
            <li key={item.name}>
              <Link to={`/recipes?${linkKey}=${encodeURIComponent(item.name)}`} title={`Browse ${item.name} recipes`}>
                <span className="bar-label">{item.name}</span>
                <span className="bar-track">
                  <span className="bar-fill" style={{ width: `${(item.count / max) * 100}%` }} />
                </span>
                <span className="bar-count">{item.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Weekly calorie column chart — hand-drawn, no chart library. */
export function WeekChart({ byDay }) {
  const max = Math.max(1, ...byDay.map((day) => day.calories));

  return (
    <section className="panel">
      <header className="panel-head">
        <h3>Calories by day</h3>
        <span className="muted">across every plan</span>
      </header>

      <div className="week-chart">
        {byDay.map((day) => (
          <div key={day.day} className="week-col" title={`${day.day}: ${day.calories} kcal`}>
            <div className="week-bar-wrap">
              <div
                className={`week-bar ${day.calories === 0 ? "is-empty" : ""}`}
                style={{ height: `${Math.max(3, (day.calories / max) * 100)}%` }}
              />
            </div>
            <span className="week-day">{day.short}</span>
            <span className="week-value">{day.calories ? `${(day.calories / 1000).toFixed(1)}k` : "—"}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
