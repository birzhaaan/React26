import { CLUB_BY_ID } from "../data/clubs";
import { topScorers } from "../engine/season";

export default function TopScorers({ season }) {
  const scorers = topScorers(season, 8);

  return (
    <section className="panel scorers-panel">
      <h2>Golden boot</h2>

      {scorers.length === 0 ? (
        <p className="empty">No goals scored yet.</p>
      ) : (
        <ol className="scorer-list">
          {scorers.map((player, index) => (
            <li
              key={player.id}
              className={player.clubId === season.clubId ? "mine" : ""}
            >
              <span className="rank">{index + 1}</span>
              <i
                className="dot"
                style={{ "--club": CLUB_BY_ID[player.clubId].colour }}
                aria-hidden="true"
              />
              <span className="scorer-name">{player.name}</span>
              <span className="scorer-club">{CLUB_BY_ID[player.clubId].short}</span>
              <span className="scorer-goals">{player.goals}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
