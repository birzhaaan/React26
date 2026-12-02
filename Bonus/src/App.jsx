import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ClubSelect from "./components/ClubSelect";
import LeagueTable from "./components/LeagueTable";
import MatchdayPanel from "./components/MatchdayPanel";
import PointsChart from "./components/PointsChart";
import SeasonControls from "./components/SeasonControls";
import SeasonSummary from "./components/SeasonSummary";
import TopScorers from "./components/TopScorers";
import { CLUB_BY_ID, LEAGUE_NAME } from "./data/clubs";
import { randomSeedWord } from "./engine/random";
import {
  buildTable,
  createSeason,
  isFinished,
  playMatchday,
  playMatchdays,
} from "./engine/season";

const SPEEDS = [
  { label: "1x", ms: 1100 },
  { label: "2x", ms: 550 },
  { label: "4x", ms: 240 },
];

function readLink() {
  const params = new URLSearchParams(window.location.search);
  const seed = params.get("seed");
  const club = params.get("club");

  if (seed && club && CLUB_BY_ID[club]) return { seed, club };
  return null;
}

export default function App() {
  const [season, setSeason] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const startedFromLink = useRef(false);

  const start = useCallback((clubId, seedText) => {
    const seed = seedText ?? randomSeedWord();
    const fresh = createSeason({ seedText: seed, clubId });

    setSeason(fresh);
    setPlaying(false);
    setSummaryOpen(false);

    const url = `${window.location.pathname}?seed=${encodeURIComponent(seed)}&club=${clubId}`;
    window.history.replaceState(null, "", url);
  }, []);

  const leaveSeason = useCallback(() => {
    setSeason(null);
    setPlaying(false);
    setSummaryOpen(false);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // A shared link drops you straight into that exact season.
  useEffect(() => {
    if (startedFromLink.current) return;
    startedFromLink.current = true;

    const link = readLink();
    if (link) start(link.club, link.seed);
  }, [start]);

  const finished = season ? isFinished(season) : false;

  useEffect(() => {
    if (!playing || !season || finished) return undefined;

    const timer = setTimeout(() => {
      setSeason((current) => (current ? playMatchday(current) : current));
    }, SPEEDS[speedIndex].ms);

    return () => clearTimeout(timer);
  }, [playing, season, finished, speedIndex]);

  useEffect(() => {
    if (finished) {
      setPlaying(false);
      setSummaryOpen(true);
    }
  }, [finished]);

  const table = useMemo(
    () => (season ? buildTable(season.stats) : []),
    [season]
  );

  function handleNext() {
    setPlaying(false);
    setSeason((current) => (current ? playMatchday(current) : current));
  }

  function handleFinish() {
    setPlaying(false);
    setSeason((current) =>
      current ? playMatchdays(current, current.fixtures.length) : current
    );
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (!season) {
    return <ClubSelect onPick={(clubId) => start(clubId)} />;
  }

  const myClub = CLUB_BY_ID[season.clubId];

  return (
    <div className="app" style={{ "--club": myClub.colour }}>
      <header className="masthead">
        <div className="masthead-title">
          <button
            type="button"
            className="back"
            onClick={leaveSeason}
            aria-label="Back to club selection"
          >
            ←
          </button>

          <span className="crest" aria-hidden="true" />

          <div>
            <h1>{LEAGUE_NAME}</h1>
            <p>
              Managing <strong>{myClub.city} {myClub.nickname}</strong>
            </p>
          </div>
        </div>

        <div className="masthead-actions">
          <button type="button" className="ghost" onClick={handleShare}>
            {copied ? "Link copied" : "Share season"}
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => start(season.clubId)}
          >
            New season
          </button>
        </div>
      </header>

      <SeasonControls
        season={season}
        playing={playing}
        finished={finished}
        speeds={SPEEDS}
        speedIndex={speedIndex}
        onNext={handleNext}
        onToggle={() => setPlaying((value) => !value)}
        onFinish={handleFinish}
        onSpeed={setSpeedIndex}
      />

      <main className="layout">
        <section className="panel table-panel">
          <h2>Standings</h2>
          <LeagueTable table={table} season={season} />
        </section>

        <div className="side">
          <MatchdayPanel season={season} />
          <TopScorers season={season} />
        </div>

        <section className="panel chart-panel">
          <h2>Points race</h2>
          <PointsChart season={season} />
        </section>
      </main>

      {summaryOpen && (
        <SeasonSummary
          season={season}
          table={table}
          onClose={() => setSummaryOpen(false)}
          onRestart={() => start(season.clubId)}
        />
      )}
    </div>
  );
}