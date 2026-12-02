/** Name pools used to generate squads. Every player in the game is invented. */

export const FIRST_NAMES = [
  "Arman", "Nurlan", "Dias", "Baurzhan", "Yerlan", "Aibek", "Daniyar", "Timur",
  "Azamat", "Olzhas", "Sanzhar", "Alikhan", "Madiyar", "Nurzhan", "Rustem",
  "Askhat", "Ruslan", "Bekzat", "Yerzhan", "Kuanysh", "Abay", "Temirlan",
  "Miras", "Ablai", "Zhanibek", "Dauren", "Serik", "Marat", "Kairat", "Zhandos",
  "Alibek", "Sultan", "Yernar", "Damir", "Aidos", "Nurbek", "Zhasulan",
];

export const LAST_NAMES = [
  "Serikov", "Abenov", "Tolegenov", "Kaliev", "Nurpeisov", "Baitassov",
  "Omarov", "Zhaksybekov", "Mukanov", "Sadykov", "Yesimov", "Bekov",
  "Suleimenov", "Iskakov", "Dosanov", "Karimov", "Tulegenov", "Alimzhanov",
  "Zhunusov", "Ospanov", "Rakhimov", "Beisenov", "Akhmetov", "Baizhanov",
  "Amirov", "Seitkaliev", "Nurmagambetov", "Dauletov", "Kudaibergenov",
  "Shaimerdenov", "Zhumabekov", "Kassymov", "Aitbayev", "Mergenov",
];

/** A handful of overseas players, because every league has a few. */
export const IMPORTS = [
  "Marco Vieira", "Ante Kovac", "Tunde Bello", "Hiroshi Mori", "Lucas Ferreira",
  "Stefan Novak", "Omar Haddad", "Kwame Mensah", "Petar Ilic", "Diego Rojas",
  "Yusuf Demir", "Niko Virtanen", "Samir Toure", "Pavel Hruska", "Leon Vermeer",
];

export const POSITION_PLAN = [
  { position: "GK", count: 2 },
  { position: "DF", count: 6 },
  { position: "MF", count: 6 },
  { position: "FW", count: 4 },
];

/** How likely a player of each position is to be the one who scores. */
export const SCORING_WEIGHT = {
  GK: 0.004,
  DF: 0.12,
  MF: 0.42,
  FW: 1,
};
