import { CLUBS } from "../data/clubs";
import {
  FIRST_NAMES,
  IMPORTS,
  LAST_NAMES,
  POSITION_PLAN,
  SCORING_WEIGHT,
} from "../data/names";
import { randomInt, shuffle } from "./random";

/**
 * Builds a full squad for every club.
 *
 * Player ratings are drawn around the club's own strength, so a title
 * contender naturally fields better players than a relegation candidate.
 */
export function buildSquads(rng) {
  const squads = {};
  const usedNames = new Set();

  const nextName = () => {
    // Roughly one player in eight is an overseas signing.
    if (rng() < 0.12) {
      const candidate = IMPORTS[randomInt(rng, 0, IMPORTS.length - 1)];
      if (!usedNames.has(candidate)) {
        usedNames.add(candidate);
        return candidate;
      }
    }

    for (let attempt = 0; attempt < 40; attempt += 1) {
      const first = FIRST_NAMES[randomInt(rng, 0, FIRST_NAMES.length - 1)];
      const last = LAST_NAMES[randomInt(rng, 0, LAST_NAMES.length - 1)];
      const candidate = `${first} ${last}`;

      if (!usedNames.has(candidate)) {
        usedNames.add(candidate);
        return candidate;
      }
    }

    return `${FIRST_NAMES[0]} ${usedNames.size}`;
  };

  for (const club of CLUBS) {
    const base = Math.round((club.attack + club.defence) / 2);
    const players = [];

    for (const slot of POSITION_PLAN) {
      for (let i = 0; i < slot.count; i += 1) {
        const rating = Math.max(
          40,
          Math.min(95, base + randomInt(rng, -9, 9) + (i === 0 ? 4 : 0))
        );

        players.push({
          id: `${club.id}-${players.length}`,
          name: nextName(),
          clubId: club.id,
          position: slot.position,
          rating,
          // Chance of being the scorer: position matters most, form second.
          scoringWeight: SCORING_WEIGHT[slot.position] * (rating / 70) ** 2,
        });
      }
    }

    squads[club.id] = shuffle(rng, players).sort(
      (a, b) =>
        POSITION_PLAN.findIndex((slot) => slot.position === a.position) -
        POSITION_PLAN.findIndex((slot) => slot.position === b.position)
    );
  }

  return squads;
}

export function flattenPlayers(squads) {
  return Object.values(squads).flat();
}
