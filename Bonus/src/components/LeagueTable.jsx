import { CLUB_BY_ID, CHAMPIONS_SPOTS, EUROPE_SPOTS, RELEGATION_SPOTS, CLUBS } from "../data/clubs";
import { movement } from "../engine/season";

function zoneOf(position) {
  if (position <= CHAMPIONS_SPOTS) return "champions";
  if (position <= EUROPE_SPOTS) return "europe";
  if (position > CLUBS.length - RELEGATION_SPOTS) return "relegation";
  return "";
}

function Movement({ places }) {
  if (places === 0) return <span className="move none">–</span>;

  return (
    <span className={places > 0 ? "move up" : "move down"}>
      {places > 0 ? "▲" : "▼"}
      {Math.abs(places)}
    </span>
  );
}

export default function LeagueTable({ table, season }) {
  return (
    <div className="table">
      <div className="table-head">
        <span className="col-pos">#</span>
        <span className="col-club">Club</span>
        <span className="col-num">P</span>
        <span className="col-num wide-only">W</span>
        <span className="col-num wide-only">D</span>
        <span className="col-num wide-only">L</span>
        <span className="col-num wide-only">GF</span>
        <span className="col-num wide-only">GA</span>
        <span className="col-num">GD</span>
        <span className="col-num pts">Pts</span>
        <span className="col-form wide-only">Form</span>
      </div>

      <div
        className="table-body"
        style={{ height: `calc(var(--row-h) * ${table.length})` }}
      >
        {table.map((row) => {
          const club = CLUB_BY_ID[row.clubId];
          const isMine = row.clubId === season.clubId;

          return (
            <div
              key={row.clubId}
              className={`table-row ${zoneOf(row.position)} ${isMine ? "mine" : ""}`}
              style={{
                transform: `translateY(calc(var(--row-h) * ${row.position - 1}))`,
                "--club": club.colour,
              }}
            >
              <span className="col-pos">
                <b>{row.position}</b>
                <Movement places={movement(season, row.clubId)} />
              </span>

              <span className="col-club">
                <span className="dot" aria-hidden="true" />
                <span className="club-full">
                  {club.city} <em>{club.nickname}</em>
                </span>
                <span className="club-abbr">{club.short}</span>
              </span>

              <span className="col-num">{row.played}</span>
              <span className="col-num wide-only">{row.won}</span>
              <span className="col-num wide-only">{row.drawn}</span>
              <span className="col-num wide-only">{row.lost}</span>
              <span className="col-num wide-only">{row.goalsFor}</span>
              <span className="col-num wide-only">{row.goalsAgainst}</span>
              <span className="col-num">
                {row.goalDifference > 0 ? "+" : ""}
                {row.goalDifference}
              </span>
              <span className="col-num pts">{row.points}</span>

              <span className="col-form wide-only">
                {row.form.slice(-5).map((result, index) => (
                  <span key={index} className={`chip ${result}`}>
                    {result}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>

      <div className="legend">
        <span><i className="swatch champions" /> Champions League</span>
        <span><i className="swatch europe" /> Europa places</span>
        <span><i className="swatch relegation" /> Relegation</span>
      </div>
    </div>
  );
}
