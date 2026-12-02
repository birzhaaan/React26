import { useEffect } from "react";
import { CLUBS, CLUB_BY_ID, RELEGATION_SPOTS } from "../data/clubs";
import { topScorers } from "../engine/season";

function ordinal(position) {
  const rules = { 1: "st", 2: "nd", 3: "rd" };
  const suffix = position > 3 && position < 21 ? "th" : rules[position % 10] ?? "th";
  return `${position}${suffix}`;
}

function verdict(position) {
  if (position === 1) return "Champions of the steppe.";
  if (position <= 2) return "Champions League football secured.";
  if (position <= 5) return "A European night or two to look forward to.";
  if (position <= CLUBS.length - RELEGATION_SPOTS) return "A season of quiet consolidation.";
  return "Relegated. Next year starts in the second tier.";
}

export default function SeasonSummary({ season, table, onClose, onRestart }) {
  const champion = CLUB_BY_ID[table[0].clubId];
  const mine = table.find((row) => row.clubId === season.clubId);
  const myClub = CLUB_BY_ID[season.clubId];
  const relegated = table.slice(-RELEGATION_SPOTS);
  const [boot] = topScorers(season, 1);

  // Escape closes the overlay, so the header stays reachable.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Season summary"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="summary">
        <button
          type="button"
          className="summary-close"
          onClick={onClose}
          aria-label="Close summary"
        >
          ×
        </button>

        <p className="summary-kicker">Season complete</p>

        <h2 style={{ "--club": champion.colour }}>
          <span className="trophy" aria-hidden="true">🏆</span>
          {champion.city} {champion.nickname}
        </h2>

        <p className="summary-sub">
          win the title with {table[0].points} points
        </p>

        <div className="summary-cards">
          <div className="summary-card" style={{ "--club": myClub.colour }}>
            <span className="summary-label">Your finish</span>
            <strong>{ordinal(mine.position)}</strong>
            <span className="summary-meta">
              {mine.won}W {mine.drawn}D {mine.lost}L · {mine.points} pts
            </span>
            <p className="verdict">{verdict(mine.position)}</p>
          </div>

          {boot && (
            <div
              className="summary-card"
              style={{ "--club": CLUB_BY_ID[boot.clubId].colour }}
            >
              <span className="summary-label">Golden boot</span>
              <strong>{boot.goals}</strong>
              <span className="summary-meta">
                {boot.name} · {CLUB_BY_ID[boot.clubId].short}
              </span>
            </div>
          )}

          <div className="summary-card">
            <span className="summary-label">Relegated</span>
            <strong className="small">
              {relegated.map((row) => CLUB_BY_ID[row.clubId].city).join(" · ")}
            </strong>
            <span className="summary-meta">
              {relegated.map((row) => `${row.points} pts`).join(" · ")}
            </span>
          </div>
        </div>

        <div className="summary-actions">
          <button type="button" className="primary" onClick={onRestart}>
            Play another season
          </button>
          <button type="button" className="ghost" onClick={onClose}>
            Review the table
          </button>
        </div>
      </div>
    </div>
  );
}