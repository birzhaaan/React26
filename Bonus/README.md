# Dala Premier League — Season Simulator

**Bonus task: an application generated entirely with AI.**

Pick a club, press play, and watch a full thirty-matchday football season
simulate itself — live league table, scorers, form, and a points race that
decides who lifts the trophy.

**Live demo:** https://birzhaaan.github.io/React26/Bonus/

---

## The idea

Most football games let you play matches. This one lets you watch a *league*
happen.

You choose one of sixteen fictional clubs named after cities of Kazakhstan,
then the engine plays out the entire season. Every matchday, eight matches are
simulated at once: scorelines, goalscorers and the minutes they scored in. The
standings reorder themselves with an animation, so you literally watch your
club slide up and down the table. A points-race chart tracks you against the
league leader, and when the thirtieth matchday ends you get a verdict — title,
Europe, mid-table, or relegation.

The interesting part is that **nothing is hard-coded**. There is no list of
results, no pre-written story. Clubs, squads, fixtures and every single goal
are generated from one seed, which means:

- the whole season is reproducible from a short text seed
- the "Share season" button copies a link that replays your exact championship
  on anyone else's machine
- a title favourite really can collapse, and an outsider really can win

### What makes the match engine non-trivial

Goals are not a random dice roll. Each side gets an **expected number of
goals** from the ratio between its attack rating and the opponent's defence
rating, adjusted for home advantage and recent form. The actual scoreline is
then a **Poisson draw** around that expectation — the same model used to price
football markets, because real scorelines genuinely follow a Poisson
distribution.

The result is a league that behaves like a real one. Over 150 simulated
seasons:

| Measure | This engine | Real top leagues |
|---|---|---|
| Goals per match | 2.85 | ≈ 2.7 – 2.9 |
| Home wins | 45.1 % | ≈ 45 % |
| Draws | 23.5 % | ≈ 24 % |

And the table respects the ratings without being predictable — the strongest
club averages 3rd place and wins roughly a third of the titles, while clubs
ranked 5th–8th by rating still take a championship now and then.

Goalscorers are weighted too: forwards score far more often than defenders, and
a better-rated player in the same position is more likely to be the one who
finds the net. Goalkeepers almost never score — but the model leaves the door
open, so once in a long while one does.

---

## Features

- **Sixteen clubs** with distinct colours, nicknames and attack/defence ratings
- **Generated squads** — eighteen invented players per club, rated around their
  club's strength, with positions that affect scoring odds
- **A real calendar** — double round-robin built with the circle method, so
  every club plays every other club home and away
- **Live standings** with animated row reordering, position-change arrows,
  last-five form chips and European/relegation zones
- **Matchday panel** — your match featured with its scorers, plus every other
  result of the round
- **Golden boot race** updated after every matchday
- **Points-race chart** (hand-drawn SVG, no chart library) comparing you, the
  league leader and the league average
- **Playback controls** — next matchday, auto-play at 1x/2x/4x, or simulate the
  rest of the season instantly
- **End-of-season summary** — champion, your finishing position with a verdict,
  the golden boot winner and who went down
- **Shareable seasons** — the URL carries the seed and your club
- **Fully responsive**, from a 320px phone to a wide desktop, with reduced
  motion respected

---

## Tech

- React 19 + Vite, no UI or chart libraries
- Plain CSS, hand-written (about 900 lines), dark pitch-themed
- No backend, no API keys, no external data — everything is generated in the
  browser
- Deployed to GitHub Pages

### Structure

```
src/
├── data/
│   ├── clubs.js        # the sixteen clubs and their ratings
│   └── names.js        # name pools and position/scoring weights
├── engine/
│   ├── random.js       # seeded RNG (mulberry32), Poisson draw, weighted pick
│   ├── squads.js       # procedural squad generation
│   ├── fixtures.js     # double round-robin (circle method)
│   ├── match.js        # the match engine
│   └── season.js       # season state, table building, standings history
├── components/
│   ├── ClubSelect.jsx
│   ├── LeagueTable.jsx
│   ├── MatchdayPanel.jsx
│   ├── TopScorers.jsx
│   ├── PointsChart.jsx
│   ├── SeasonControls.jsx
│   └── SeasonSummary.jsx
├── App.jsx
├── main.jsx
└── index.css
```

The engine folder is pure logic — no React, no DOM. It can be run from Node to
validate the model statistically, which is how the numbers in the table above
were produced.

---

## Running locally

```bash
npm install
npm run dev
```

Build and deploy:

```bash
npm run build
npm run deploy
```

`vite.config.js` sets `base: '/React26/Bonus/'` because the app is served from
a subfolder on GitHub Pages.

---

## The prompt

This application was generated entirely by AI (Claude). The conversation was
in Russian; the exact messages are reproduced below, with translations.

**1. The assignment was pasted in, followed by:**

> теперь это

*("now this")*

**2. Asked which idea to build, the answer was:**

> есть что то связано с футболом?

*("is there anything football-related?")*

**3. Four football concepts were offered. The one chosen:**

> Season Simulator — сезон за 5 минут
>
> Выбираешь клуб, движок играет весь чемпионат: живая таблица, результаты
> туров, бомбардиры, форма команд. Алгоритм на распределении Пуассона —
> сильно выглядит технически.

*("Season Simulator — a season in 5 minutes. You pick a club, the engine plays
the whole championship: live table, round results, top scorers, team form.
Poisson-distribution algorithm — technically impressive.")*

Everything else — the Kazakh-city league, the sixteen clubs, the Poisson match
engine, the procedural squads, the animated table, the SVG chart, the styling
and the responsive layout — was produced by the AI from those three messages,
then verified by building the project, screenshotting it at desktop and phone
widths, and running the engine over 150 seasons to check the goals-per-match,
home-win and draw rates against real football.

---

## A note on content

Every club, player and competition in this app is **fictional**. No real club
names, crests, player names or league data are used.
