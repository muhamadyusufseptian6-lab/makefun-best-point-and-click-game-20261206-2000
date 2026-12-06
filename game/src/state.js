// MARROWLIGHT v3 — game state.
// Pure data, no DOM, no clock: the state is everything the game remembers, and
// every change to it goes through the small helpers below so the puzzles, the
// walk and the screenshots all read the same truth. A fresh state is what a
// new game, a screenshot stage and a node test all start from.
import { MOVE_BUDGET, SEED_DEFAULT } from './config.js';

export function createState(seed = SEED_DEFAULT) {
  return {
    seed,
    // Title, play or ending. The loop only advances the world while playing.
    screen: 'title',
    room: 'cottage',
    movesLeft: MOVE_BUDGET,
    // Story flags. Bram's memory, the cat's memory and every puzzle step live here.
    flags: {
      fishTaken: false,
      catFed: false,
      keyTaken: false,
      oilTaken: false,
      matchesTaken: false,
      crankTaken: false,
      resinTaken: false,
      ragTaken: false,
      doorUnlocked: false,
      lensResined: false,
      lensMended: false,
      lampFilled: false,
      clockWound: false,
      lampLit: false,
      candleLit: false,
      needleTaken: false,
      flagTaken: false,
      hingesOiled: false,
      flagMended: false,
      flagHoisted: false,
      lanternTaken: false,
      ropeTaken: false,
      harbourLanternLit: false,
      ropeTied: false,
      bellRung: false,
      talkedBram: false,
      talkedBramAfterCat: false,
      talkedBramAfterBoathouse: false,
      talkedBramAfterFlag: false,
      talkedBramAfterQuay: false,
      talkedBramAfterLens: false,
      gullCounted: false,
    },
    // The strip starts with exactly two objects: the watch and the candle.
    inventory: ['watch', 'candle'],
    // Every keepsake ever picked up, even ones since spent: the ending screen
    // reports "keepsakes found X of 13" from this, not from what is still held.
    found: ['watch', 'candle'],
    selectedItem: null,
    // Wren, the player character. x is where she stands, tx where she is walking
    // to; steps counts fixed steps taken, and her walk pose is a function of it.
    wren: { x: 640, tx: 640, walking: false, steps: 0, face: 1 },
    // The open dialogue box, or null. { speaker, lines, index }.
    dialogue: null,
    // A one-line narration shown under the scene (examine results, failed uses).
    narration: '',
    narrationUntilStep: 0,
    // Steps advanced since the game started; drives poses, gulls and shimmer.
    stepCount: 0,
    // What the player asked Wren to do once she arrives: { kind, hotspotId, itemId }.
    pendingAction: null,
    // Ending: null while playing, { kind: 'saved' | 'scattered' | 'late', title, body }.
    ending: null,
    // A plain-text log of what happened, newest last. The ending screen quotes it.
    log: [],
  };
}

export function hasItem(state, itemId) {
  return state.inventory.indexOf(itemId) !== -1;
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
  if (state.found.indexOf(itemId) === -1) state.found.push(itemId);
}

export function removeItem(state, itemId) {
  const at = state.inventory.indexOf(itemId);
  if (at !== -1) state.inventory.splice(at, 1);
}

/** Spend one move. Returns false when the budget is already empty. */
export function spendMove(state) {
  if (state.movesLeft <= 0) return false;
  state.movesLeft -= 1;
  return true;
}

/** The ship rounds the point: too late, whatever the lamp's state. */
export function outOfMoves(state) {
  return state.movesLeft <= 0 && !state.flags.lampLit;
}

/** How many of the eleven puzzles are solved. The ending screen reports it. */
export function puzzlesSolved(state) {
  const f = state.flags;
  let n = 0;
  if (f.catFed) n += 1;
  if (f.doorUnlocked) n += 1;
  if (f.lampFilled) n += 1;
  if (f.lensMended) n += 1;
  if (f.clockWound) n += 1;
  if (f.lampLit) n += 1;
  if (f.hingesOiled) n += 1;
  if (f.flagMended) n += 1;
  if (f.flagHoisted) n += 1;
  if (f.harbourLanternLit) n += 1;
  if (f.ropeTied) n += 1;
  return n;
}

/** A short, stable summary of the state, for tests and the shot stages. */
export function stateSummary(state) {
  return [
    state.room,
    state.movesLeft,
    state.inventory.join('+'),
    Object.keys(state.flags)
      .filter((k) => state.flags[k])
      .join(','),
    state.ending ? state.ending.kind : 'playing',
  ].join(' | ');
}
