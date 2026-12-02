import { CLUBS, CLUB_BY_ID } from "../data/clubs";
import { buildFixtures } from "./fixtures";
import { simulateMatch } from "./match";
import { hashSeed, makeRng } from "./random";
import { buildSquads } from "./squads";

function blankStats() {
  return Object.fromEntries(
    CLUBS.map((club) => [
      club.id,
      {
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
        form: [],
      },
    ])
  );
}

export function createSeason({ seedText, clubId }) {
  const rng = makeRng(hashSeed(seedText));
  const squads = buildSquads(rng);
  const fixtures = buildFixtures(rng, CLUBS.map((club) => club.id));

  const season = {
    seedText,
    clubId,
    squads,
    fixtures,
    rngState: rng.state(),
    matchday: 0,
    results: [],
    goalsByPlayer: {},
    pointsHistory: [],
    standingsHistory: [],
  };

  season.stats = blankStats();
  season.standingsHistory.push(standingsOrder(season.stats));

  return season;
}

/** Plays one round and returns a brand new season object. */
export function playMatchday(season) {
  if (season.matchday >= season.fixtures.length) return season;

  const rng = makeRng(season.rngState);
  const round = season.fixtures[season.matchday];

  const formByClub = Object.fromEntries(
    Object.entries(season.stats).map(([id, entry]) => [id, entry.form])
  );

  const roundResults = round.map((fixture) =>
    simulateMatch(rng, fixture, season.squads, formByClub)
  );

  const stats = Object.fromEntries(
    Object.entries(season.stats).map(([id, entry]) => [
      id,
      { ...entry, form: [...entry.form] },
    ])
  );

  const goalsByPlayer = { ...season.goalsByPlayer };

  for (const result of roundResults) {
    const home = stats[result.home];
    const away = stats[result.away];

    home.played += 1;
    away.played += 1;
    home.goalsFor += result.homeGoals;
    home.goalsAgainst += result.awayGoals;
    away.goalsFor += result.awayGoals;
    away.goalsAgainst += result.homeGoals;

    if (result.homeGoals > result.awayGoals) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
      home.form.push("W");
      away.form.push("L");
    } else if (result.homeGoals < result.awayGoals) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
      home.form.push("L");
      away.form.push("W");
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
      home.form.push("D");
      away.form.push("D");
    }

    for (const goal of result.scorers) {
      goalsByPlayer[goal.playerId] = (goalsByPlayer[goal.playerId] ?? 0) + 1;
    }
  }

  const pointsSnapshot = Object.fromEntries(
    Object.entries(stats).map(([id, entry]) => [id, entry.points])
  );

  return {
    ...season,
    stats,
    goalsByPlayer,
    rngState: rng.state(),
    matchday: season.matchday + 1,
    results: [...season.results, roundResults],
    pointsHistory: [...season.pointsHistory, pointsSnapshot],
    standingsHistory: [...season.standingsHistory, standingsOrder(stats)],
  };
}

export function playMatchdays(season, count) {
  let current = season;

  for (let i = 0; i < count; i += 1) {
    if (current.matchday >= current.fixtures.length) break;
    current = playMatchday(current);
  }

  return current;
}

function compare(a, b) {
  if (b.points !== a.points) return b.points - a.points;

  const diffA = a.goalsFor - a.goalsAgainst;
  const diffB = b.goalsFor - b.goalsAgainst;
  if (diffB !== diffA) return diffB - diffA;

  if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;

  return CLUB_BY_ID[a.clubId].city.localeCompare(CLUB_BY_ID[b.clubId].city);
}

export function buildTable(stats) {
  return Object.entries(stats)
    .map(([clubId, entry]) => ({
      clubId,
      ...entry,
      goalDifference: entry.goalsFor - entry.goalsAgainst,
    }))
    .sort(compare)
    .map((row, index) => ({ ...row, position: index + 1 }));
}

function standingsOrder(stats) {
  return buildTable(stats).map((row) => row.clubId);
}

export function positionOf(season, clubId, matchdayIndex) {
  const order = season.standingsHistory[matchdayIndex];
  if (!order) return null;
  return order.indexOf(clubId) + 1;
}

/** How many places a club moved on the latest matchday. */
export function movement(season, clubId) {
  const last = season.standingsHistory.length - 1;
  if (last < 1) return 0;

  const before = season.standingsHistory[last - 1].indexOf(clubId);
  const after = season.standingsHistory[last].indexOf(clubId);

  return before - after;
}

export function topScorers(season, limit = 10) {
  const players = Object.values(season.squads).flat();

  return players
    .map((player) => ({ ...player, goals: season.goalsByPlayer[player.id] ?? 0 }))
    .filter((player) => player.goals > 0)
    .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function isFinished(season) {
  return season.matchday >= season.fixtures.length;
}

export function clubResults(season, clubId) {
  const list = [];

  season.results.forEach((round, index) => {
    const match = round.find(
      (result) => result.home === clubId || result.away === clubId
    );
    if (match) list.push({ ...match, matchday: index + 1 });
  });

  return list;
}
