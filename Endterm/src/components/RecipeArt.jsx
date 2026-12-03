import { useMemo } from "react";

/**
 * Procedural dish illustration.
 *
 * Every recipe gets a unique top-down "plate" drawn from its own id, so the
 * catalogue looks varied without shipping 159 photographs. It is deterministic
 * (the same recipe always draws the same plate) and entirely local, which
 * matters for the offline requirement — a cached page has its pictures,
 * because the pictures are code rather than network requests.
 */

const PALETTES = {
  Beef: ["#8c3b2e", "#b8553f", "#d98b5f", "#f0c492", "#5c2d23"],
  Pork: ["#b35c5c", "#d98080", "#efb3a3", "#f6d9c6", "#7d3b3b"],
  Chicken: ["#c98a2b", "#e3ab4a", "#f2cd79", "#f8e5b0", "#8a5d16"],
  Seafood: ["#2e7a8c", "#4aa3b8", "#86cbd9", "#c3e7ef", "#1d4f5c"],
  Pasta: ["#d6a238", "#e8c25f", "#f4dc96", "#fbf0cd", "#9c6f1d"],
  Rice: ["#d9c48f", "#ead9b4", "#f5eed8", "#c2a567", "#8f7636"],
  Vegetarian: ["#4b8b3b", "#6bb04f", "#9ed47b", "#cdeab3", "#2f5c25"],
  Salad: ["#5fa83f", "#88c45f", "#b6e08c", "#dcf2c4", "#3a6b28"],
  Soup: ["#c96a2b", "#e08d46", "#f0b377", "#f8d9b4", "#8c4518"],
  Dessert: ["#9c4a7a", "#c06d9c", "#dfa0c2", "#f2cde0", "#6b2e52"],
  Bread: ["#b9823f", "#d4a263", "#e8c694", "#f6e4c6", "#7e5725"],
  Breakfast: ["#d9a128", "#edc257", "#f7dd91", "#fbefc4", "#9a6c13"],
  "Street Food": ["#bf5730", "#d97a4c", "#eda87a", "#f7d4b4", "#80361b"],
};

const FALLBACK = ["#7a7f4a", "#9aa05f", "#bcc289", "#dde0bd", "#52562f"];

function rng(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export default function RecipeArt({ recipe, className = "", ratio = "4 / 3" }) {
  const { id = 1, category = "", title = "" } = recipe ?? {};

  const art = useMemo(() => {
    const palette = PALETTES[category] ?? FALLBACK;
    const random = rng(id * 97 + category.length * 13 + title.length);

    const pick = (list) => list[Math.floor(random() * list.length)];
    const between = (min, max) => min + random() * (max - min);

    // Ring of main components around the plate.
    const count = 5 + Math.floor(random() * 4);
    const startAngle = random() * Math.PI * 2;
    const ringRadius = between(16, 23);

    const pieces = Array.from({ length: count }, (_, index) => {
      const angle = startAngle + (index / count) * Math.PI * 2 + between(-0.18, 0.18);
      return {
        cx: 50 + Math.cos(angle) * ringRadius,
        cy: 50 + Math.sin(angle) * ringRadius * 0.96,
        r: between(5.5, 9.5),
        fill: pick(palette.slice(0, 4)),
        rotate: between(-40, 40),
        squash: between(0.62, 1),
      };
    });

    // Scattered garnish.
    const garnish = Array.from({ length: 10 + Math.floor(random() * 10) }, () => {
      const angle = random() * Math.PI * 2;
      const distance = between(4, 30);
      return {
        cx: 50 + Math.cos(angle) * distance,
        cy: 50 + Math.sin(angle) * distance * 0.95,
        r: between(0.8, 2.1),
        fill: pick(palette),
      };
    });

    return {
      palette,
      pieces,
      garnish,
      centre: { r: between(9, 14), fill: palette[1] },
      plateTint: palette[3],
      rim: palette[4],
      gradientId: `art-${id}`,
    };
  }, [category, id, title]);

  return (
    <div className={`recipe-art ${className}`} style={{ aspectRatio: ratio }} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="presentation">
        <defs>
          <radialGradient id={art.gradientId} cx="35%" cy="28%" r="85%">
            <stop offset="0%" stopColor={art.palette[3]} stopOpacity="0.55" />
            <stop offset="100%" stopColor={art.palette[4]} stopOpacity="0.92" />
          </radialGradient>
          <filter id={`${art.gradientId}-soft`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.7" />
          </filter>
        </defs>

        <rect width="100" height="100" fill={`url(#${art.gradientId})`} />

        {/* plate */}
        <circle cx="50" cy="50" r="37" fill="#fdfaf4" opacity="0.96" />
        <circle cx="50" cy="50" r="37" fill="none" stroke={art.rim} strokeOpacity="0.25" strokeWidth="0.8" />
        <circle cx="50" cy="50" r="30" fill="none" stroke={art.rim} strokeOpacity="0.16" strokeWidth="0.6" />

        <circle cx="50" cy="50" r="28" fill={art.plateTint} opacity="0.35" />

        <g filter={`url(#${art.gradientId}-soft)`} opacity="0.95">
          <circle cx="50" cy="50" r={art.centre.r} fill={art.centre.fill} />
          {art.pieces.map((piece, index) => (
            <ellipse
              key={index}
              cx={piece.cx}
              cy={piece.cy}
              rx={piece.r}
              ry={piece.r * piece.squash}
              fill={piece.fill}
              transform={`rotate(${piece.rotate} ${piece.cx} ${piece.cy})`}
            />
          ))}
        </g>

        {art.garnish.map((dot, index) => (
          <circle key={index} cx={dot.cx} cy={dot.cy} r={dot.r} fill={dot.fill} opacity="0.75" />
        ))}
      </svg>
    </div>
  );
}
