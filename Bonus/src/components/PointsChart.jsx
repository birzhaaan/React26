import { CLUBS, CLUB_BY_ID } from "../data/clubs";

const WIDTH = 640;
const HEIGHT = 240;
const PAD_LEFT = 34;
const PAD_RIGHT = 12;
const PAD_TOP = 14;
const PAD_BOTTOM = 26;

export default function PointsChart({ season }) {
  const total = season.fixtures.length;
  const history = season.pointsHistory;

  const myClub = CLUB_BY_ID[season.clubId];

  const mine = [0, ...history.map((snapshot) => snapshot[season.clubId])];
  const leader = [
    0,
    ...history.map((snapshot) => Math.max(...Object.values(snapshot))),
  ];
  const average = [
    0,
    ...history.map(
      (snapshot) =>
        Object.values(snapshot).reduce((sum, value) => sum + value, 0) /
        CLUBS.length
    ),
  ];

  const maxPoints = Math.max(10, leader[leader.length - 1] + 4);

  const x = (index) =>
    PAD_LEFT + (index / total) * (WIDTH - PAD_LEFT - PAD_RIGHT);
  const y = (points) =>
    HEIGHT - PAD_BOTTOM - (points / maxPoints) * (HEIGHT - PAD_TOP - PAD_BOTTOM);

  const toPath = (series) =>
    series
      .map((points, index) => `${index === 0 ? "M" : "L"}${x(index)} ${y(points)}`)
      .join(" ");

  const gridValues = [];
  const step = maxPoints > 60 ? 20 : 10;
  for (let value = 0; value <= maxPoints; value += step) gridValues.push(value);

  const myPoints = mine[mine.length - 1];
  const leaderPoints = leader[leader.length - 1];
  const gap = leaderPoints - myPoints;

  return (
    <div className="chart">
      <div className="chart-legend">
        <span>
          <i style={{ background: "#fbbf24" }} /> League leader
          <strong>{leaderPoints}</strong>
        </span>
        <span>
          <i style={{ background: myClub.colour }} /> {myClub.short}
          <strong>{myPoints}</strong>
        </span>
        <span className="muted">
          {gap === 0 ? "You set the pace" : `${gap} behind the top`}
        </span>
      </div>

      <div className="chart-scroll">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Points per matchday">
        {gridValues.map((value) => (
          <g key={value}>
            <line
              x1={PAD_LEFT}
              x2={WIDTH - PAD_RIGHT}
              y1={y(value)}
              y2={y(value)}
              className="grid"
            />
            <text x={6} y={y(value) + 4} className="axis">
              {value}
            </text>
          </g>
        ))}

        <line
          x1={PAD_LEFT}
          x2={WIDTH - PAD_RIGHT}
          y1={HEIGHT - PAD_BOTTOM}
          y2={HEIGHT - PAD_BOTTOM}
          className="axis-line"
        />

        {[0, Math.round(total / 2), total].map((mark) => (
          <text
            key={mark}
            x={x(mark)}
            y={HEIGHT - 8}
            className="axis"
            textAnchor="middle"
          >
            {mark === 0 ? "MD 0" : `MD ${mark}`}
          </text>
        ))}

        <path d={toPath(average)} className="line average" />
        <path d={toPath(leader)} className="line leader" />
        <path
          d={toPath(mine)}
          className="line mine"
          style={{ stroke: myClub.colour }}
        />

        {mine.length > 1 && (
          <circle
            cx={x(mine.length - 1)}
            cy={y(myPoints)}
            r="4.5"
            style={{ fill: myClub.colour }}
            className="head"
          />
        )}
      </svg>
      </div>
    </div>
  );
}
