import { CLUB_BY_ID } from "../data/clubs";
import { pickIndexWeighted, poisson, randomInt } from "./random";

/**
 * The match engine.
 *
 * Goals are not rolled as a dice score. Each side gets an expected number of
 * goals from the ratio between its attack and the opponent's defence, and the
 * actual score is a Poisson draw around that expectation — the same model
 * bookmakers use, because real football scorelines follow it closely.
 */

const AVERAGE_GOALS = 1.32;
const HOME_ADVANTAGE = 1.17;
const AWAY_PENALTY = 0.93;
const STRENGTH_CURVE = 1.15;

/** Recent results nudge the expectation by at most six per cent either way. */
function formMultiplier(form) {
  if (!form || form.length === 0) return 1;

  const recent = form.slice(-5);
  const points = recent.reduce(
    (sum, result) => sum + (result === "W" ? 3 : result === "D" ? 1 : 0),
    0
  );

  return 0.94 + (points / (recent.length * 3)) * 0.12;
}

function expectedGoals(attacker, defender, attackerForm, venueMultiplier) {
  const ratio = attacker.attack / defender.defence;
  const lambda =
    AVERAGE_GOALS *
    ratio ** STRENGTH_CURVE *
    venueMultiplier *
    formMultiplier(attackerForm);

  return Math.min(5, Math.max(0.15, lambda));
}

function pickScorers(rng, squad, goals, clubId) {
  if (goals === 0) return [];

  const outfield = squad.filter((player) => player.position !== "GK");
  const weights = outfield.map((player) => player.scoringWeight);
  const scorers = [];

  for (let i = 0; i < goals; i += 1) {
    const player = outfield[pickIndexWeighted(rng, weights)];

    scorers.push({
      playerId: player.id,
      name: player.name,
      clubId,
      minute: randomInt(rng, 1, 90),
    });
  }

  return scorers;
}

export function simulateMatch(rng, fixture, squads, formByClub) {
  const home = CLUB_BY_ID[fixture.home];
  const away = CLUB_BY_ID[fixture.away];

  const homeGoals = poisson(
    rng,
    expectedGoals(home, away, formByClub[home.id], HOME_ADVANTAGE)
  );
  const awayGoals = poisson(
    rng,
    expectedGoals(away, home, formByClub[away.id], AWAY_PENALTY)
  );

  const scorers = [
    ...pickScorers(rng, squads[home.id], homeGoals, home.id),
    ...pickScorers(rng, squads[away.id], awayGoals, away.id),
  ].sort((a, b) => a.minute - b.minute);

  return {
    home: home.id,
    away: away.id,
    homeGoals,
    awayGoals,
    scorers,
  };
}
