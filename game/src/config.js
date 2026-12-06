// MARROWLIGHT v3 — configuration.
// One place for every number the rest of the game trusts: the canvas size, the
// move budget (the Gullwing's deadline), the fixed step, walk speed, the seed and
// the palette. Nothing here reads the clock or the network.
export const VIEW = { width: 1280, height: 720 };

export const STEP = 1 / 60;
export const WALK_SPEED = 260; // pixels per second, fixed step
export const SEED_DEFAULT = 20261207;
export const MOVE_BUDGET = 30; // moves until the Gullwing rounds the point

export const FLOOR_Y = { cottage: 600, cliff: 584, boathouse: 600, quay: 600, lamp: 606 };

export const GAME_TITLE = 'MARROWLIGHT';
export const GAME_TAGLINE =
  '5 rooms, 11 puzzles, 3 endings, 13 keepsakes — relight the lighthouse of Emberwick before the Gullwing rounds the point';

export const OBJECTIVE = 'Light the Marrowlight before the Gullwing rounds the point.';

// Warm lamp-light palette: every room is painted from these, so the game keeps
// one art voice from the cottage fire to the great lens.
export const PALETTE = {
  ink: '#241a12',
  parchment: '#f2e3c2',
  parchmentDim: '#d8c49a',
  brass: '#c9973f',
  brassDark: '#8a6420',
  copper: '#b06a35',
  seaDeep: '#1d3a4a',
  sea: '#2e5a6e',
  seaFoam: '#bfe3d8',
  skyDusk: '#e8a35c',
  skyDuskDeep: '#b45a3c',
  skyNight: '#2c3550',
  cliff: '#4a3b30',
  cliffLight: '#6b5747',
  wood: '#6e4a2f',
  woodDark: '#4a2f1c',
  woodLight: '#8a6238',
  plaster: '#cbb693',
  fire: '#ff9a2e',
  fireCore: '#ffd76a',
  lensGlass: '#cfe8ef',
  lensEdge: '#7fa8b5',
  wrenCoat: '#d9a521',
  wrenScarf: '#b3372e',
  bramCoat: '#2e4057',
  catBlack: '#17120e',
  glowWarm: 'rgba(255, 170, 60, 0.55)',
  glowCool: 'rgba(160, 210, 225, 0.45)',
};

export const HOTSPOT_GLOW = 'rgba(255, 214, 106, 0.9)';
export const HOTSPOT_GLOW_FILL = 'rgba(255, 214, 106, 0.18)';
