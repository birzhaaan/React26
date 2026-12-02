/**
 * The Dala Premier League.
 *
 * Sixteen fictional clubs named after cities of Kazakhstan. Ratings drive the
 * match engine: `attack` raises the goals a club is expected to score,
 * `defence` lowers the goals it is expected to concede.
 */

export const CLUBS = [
  {
    id: "almaty",
    city: "Almaty",
    nickname: "Arystan",
    short: "ALM",
    colour: "#e53935",
    attack: 88,
    defence: 80,
  },
  {
    id: "astana",
    city: "Astana",
    nickname: "Burkit",
    short: "AST",
    colour: "#1e88e5",
    attack: 86,
    defence: 84,
  },
  {
    id: "shymkent",
    city: "Shymkent",
    nickname: "Jolbarys",
    short: "SHY",
    colour: "#fb8c00",
    attack: 80,
    defence: 78,
  },
  {
    id: "turkistan",
    city: "Turkistan",
    nickname: "Baiterek",
    short: "TUR",
    colour: "#fdd835",
    attack: 78,
    defence: 76,
  },
  {
    id: "aktobe",
    city: "Aktobe",
    nickname: "Qyran",
    short: "AKT",
    colour: "#43a047",
    attack: 75,
    defence: 74,
  },
  {
    id: "oskemen",
    city: "Oskemen",
    nickname: "Altai",
    short: "OSK",
    colour: "#5e35b1",
    attack: 74,
    defence: 72,
  },
  {
    id: "taraz",
    city: "Taraz",
    nickname: "Tulpar",
    short: "TAR",
    colour: "#8e24aa",
    attack: 72,
    defence: 70,
  },
  {
    id: "pavlodar",
    city: "Pavlodar",
    nickname: "Dauyl",
    short: "PAV",
    colour: "#00acc1",
    attack: 70,
    defence: 71,
  },
  {
    id: "atyrau",
    city: "Atyrau",
    nickname: "Kaspi",
    short: "ATY",
    colour: "#00897b",
    attack: 68,
    defence: 68,
  },
  {
    id: "semey",
    city: "Semey",
    nickname: "Qusbegi",
    short: "SEM",
    colour: "#d81b60",
    attack: 67,
    defence: 65,
  },
  {
    id: "karaganda",
    city: "Qaraghandy",
    nickname: "Komir",
    short: "QAR",
    colour: "#78909c",
    attack: 66,
    defence: 76,
  },
  {
    id: "taldykorgan",
    city: "Taldykorgan",
    nickname: "Jetisu",
    short: "TLD",
    colour: "#7cb342",
    attack: 65,
    defence: 64,
  },
  {
    id: "kostanay",
    city: "Kostanay",
    nickname: "Dala",
    short: "KST",
    colour: "#c0ca33",
    attack: 63,
    defence: 66,
  },
  {
    id: "oral",
    city: "Oral",
    nickname: "Boran",
    short: "ORL",
    colour: "#546e7a",
    attack: 62,
    defence: 62,
  },
  {
    id: "aktau",
    city: "Aqtau",
    nickname: "Teniz",
    short: "AQT",
    colour: "#039be5",
    attack: 60,
    defence: 60,
  },
  {
    id: "kyzylorda",
    city: "Kyzylorda",
    nickname: "Syrdariya",
    short: "KZL",
    colour: "#6d4c41",
    attack: 58,
    defence: 58,
  },
];

export const CLUB_BY_ID = Object.fromEntries(CLUBS.map((club) => [club.id, club]));

export const LEAGUE_NAME = "Dala Premier League";

/** Clubs finishing in these positions (1-indexed) qualify or go down. */
export const CHAMPIONS_SPOTS = 2;
export const EUROPE_SPOTS = 5;
export const RELEGATION_SPOTS = 2;
