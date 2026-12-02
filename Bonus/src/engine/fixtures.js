import { shuffle } from "./random";

/**
 * Builds a double round-robin calendar with the circle method.
 *
 * Sixteen clubs give fifteen rounds in which everyone plays everyone once;
 * the second half of the season repeats those rounds with home and away
 * swapped, in a shuffled order so the run-in is never predictable.
 */
export function buildFixtures(rng, clubIds) {
  const teams = shuffle(rng, clubIds);
  const count = teams.length;
  const half = count / 2;

  let rotating = teams.slice(1);
  const firstHalf = [];

  for (let round = 0; round < count - 1; round += 1) {
    const order = [teams[0], ...rotating];
    const pairs = [];

    for (let i = 0; i < half; i += 1) {
      const a = order[i];
      const b = order[count - 1 - i];

      // Alternate so no club hosts every single week.
      const aIsHome = (round + i) % 2 === 0;
      pairs.push(aIsHome ? { home: a, away: b } : { home: b, away: a });
    }

    firstHalf.push(pairs);
    rotating = [rotating[rotating.length - 1], ...rotating.slice(0, -1)];
  }

  const secondHalf = firstHalf.map((pairs) =>
    pairs.map((pair) => ({ home: pair.away, away: pair.home }))
  );

  return [...firstHalf, ...shuffle(rng, secondHalf)];
}
