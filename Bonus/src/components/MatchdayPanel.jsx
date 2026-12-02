import { CLUB_BY_ID } from "../data/clubs";

function Scoreline({ result, highlight }) {
  const home = CLUB_BY_ID[result.home];
  const away = CLUB_BY_ID[result.away];

  return (
    <li className={`fixture ${highlight ? "highlight" : ""}`}>
      <span className="team home">
        <span className="club-abbr">{home.short}</span>
        <i className="dot" style={{ "--club": home.colour }} aria-hidden="true" />
      </span>

      <span className="score">
        {result.homeGoals}
        <em>:</em>
        {result.awayGoals}
      </span>

      <span className="team away">
        <i className="dot" style={{ "--club": away.colour }} aria-hidden="true" />
        <span className="club-abbr">{away.short}</span>
      </span>
    </li>
  );
}

export default function MatchdayPanel({ season }) {
  const round = season.results[season.results.length - 1];

  if (!round) {
    return (
      <section className="panel">
        <h2>Matchday</h2>
        <p className="empty">
          The season has not kicked off yet. Press <strong>Next matchday</strong> to
          play the opening round.
        </p>
      </section>
    );
  }

  const mine = round.find(
    (result) => result.home === season.clubId || result.away === season.clubId
  );
  const others = round.filter((result) => result !== mine);

  const myClub = CLUB_BY_ID[season.clubId];
  const isHome = mine.home === season.clubId;
  const opponent = CLUB_BY_ID[isHome ? mine.away : mine.home];
  const myGoals = isHome ? mine.homeGoals : mine.awayGoals;
  const theirGoals = isHome ? mine.awayGoals : mine.homeGoals;
  const outcome = myGoals > theirGoals ? "won" : myGoals < theirGoals ? "lost" : "drew";

  return (
    <section className="panel matchday">
      <h2>
        Matchday {season.matchday}
        <span className="muted">of {season.fixtures.length}</span>
      </h2>

      <div className={`feature ${outcome}`}>
        <p className="feature-label">
          {isHome ? "Home" : "Away"} vs {opponent.city}
        </p>

        <p className="feature-score">
          <span>{myClub.short}</span>
          <strong>
            {myGoals} : {theirGoals}
          </strong>
          <span>{opponent.short}</span>
        </p>

        <p className="feature-outcome">You {outcome}</p>

        {mine.scorers.length > 0 && (
          <ul className="scorers">
            {mine.scorers.map((goal, index) => (
              <li key={index}>
                <i
                  className="dot"
                  style={{ "--club": CLUB_BY_ID[goal.clubId].colour }}
                  aria-hidden="true"
                />
                {goal.name}
                <span className="minute">{goal.minute}&apos;</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ul className="fixtures">
        {others.map((result, index) => (
          <Scoreline key={index} result={result} />
        ))}
      </ul>
    </section>
  );
}
