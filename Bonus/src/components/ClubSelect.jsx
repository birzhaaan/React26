import { CLUBS, LEAGUE_NAME } from "../data/clubs";

function strengthLabel(club) {
  const overall = (club.attack + club.defence) / 2;
  if (overall >= 82) return "Title favourite";
  if (overall >= 73) return "Europe contender";
  if (overall >= 65) return "Mid-table";
  return "Relegation battle";
}

export default function ClubSelect({ onPick }) {
  return (
    <div className="app select-screen">
      <header className="hero">
        <span className="crest large" aria-hidden="true" />
        <h1>{LEAGUE_NAME}</h1>
        <p className="hero-lead">
          Pick a club and watch an entire thirty-matchday season play out.
          Every goal is simulated, every table position is earned.
        </p>
      </header>

      <div className="club-grid">
        {CLUBS.map((club) => (
          <button
            key={club.id}
            type="button"
            className="club-card"
            style={{ "--club": club.colour }}
            onClick={() => onPick(club.id)}
          >
            <span className="club-stripe" aria-hidden="true" />

            <span className="club-head">
              <span className="club-badge">{club.short}</span>
              <span className="club-names">
                <strong>{club.city}</strong>
                <em>{club.nickname}</em>
              </span>
            </span>

            <span className="club-tag">{strengthLabel(club)}</span>

            <span className="club-bars">
              <span className="bar-row">
                <span className="bar-label">ATT</span>
                <span className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ width: `${club.attack}%` }}
                  />
                </span>
                <span className="bar-value">{club.attack}</span>
              </span>

              <span className="bar-row">
                <span className="bar-label">DEF</span>
                <span className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ width: `${club.defence}%` }}
                  />
                </span>
                <span className="bar-value">{club.defence}</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      <footer className="select-footer">
        <p>
          All clubs and players are fictional. Scorelines come from a Poisson
          model driven by each club&apos;s attack and defence ratings.
        </p>
      </footer>
    </div>
  );
}
