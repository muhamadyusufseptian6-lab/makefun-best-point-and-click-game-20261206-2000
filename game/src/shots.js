// MARROWLIGHT v3 — screenshot staging.
// ?shot=cover|cliff|lamp|ending plays the REAL game forward from a fresh world
// for a scripted list of actions, through the same puzzle handlers a player
// uses — never a mock frame. The same seed always gives the same frame, so a
// screenshot taken today matches one taken tomorrow. This is the kit starter's
// own pattern (shots.js), written fresh for this game.
//
// cover  — the cottage, mid-game: fish fed, key won, Bram talking, the strip
//          holding six keepsakes, the Gullwing still an hour out.
// cliff  — the cliff path after the boathouse detour: the storm flag hoisted
//          on its pole, Wren standing beneath it, the lighthouse door waiting.
// lamp   — the lamp room: lens mended, lamp filled, Wren at the clockwork with
//          the crank in hand, her thought-line on screen.
// ending — the full win path, lit: the beam sweeping, THE GULLWING TURNS,
//          with the flag flying in the ending text.
import { SEED_DEFAULT } from './config.js';
import { createState } from './state.js';
import { tryTake, tryUse, tryGo, tryTalk, endingFor } from './puzzles.js';
import { openDialogue, say } from './dialogue.js';
import { walkTo, stepWalk } from './walk.js';
import { hotspotById } from './puzzles.js';

// Walk Wren to a hotspot's stand point, stepping the fixed-step walk until she
// arrives (bounded, so a stage can never hang).
function walkToHotspot(state, hotspot) {
  walkTo(state, hotspot.stand, null);
  for (let i = 0; i < 600 && state.wren.walking; i += 1) {
    state.stepCount += 1;
    stepWalk(state);
  }
}

function doTake(state, hotspotId) {
  const h = hotspotById(state.room, hotspotId);
  if (!h) return;
  walkToHotspot(state, h);
  const r = tryTake(state, h);
  if (r.line) say(state, r.line);
}

function doUse(state, hotspotId, itemId) {
  const h = hotspotById(state.room, hotspotId);
  if (!h) return;
  walkToHotspot(state, h);
  const r = tryUse(state, h, itemId);
  if (r.line) say(state, r.line);
  return r;
}

function doGo(state, hotspotId) {
  const h = hotspotById(state.room, hotspotId);
  if (!h) return;
  walkToHotspot(state, h);
  tryGo(state, h);
}

function doTalk(state) {
  const h = hotspotById(state.room, 'bram');
  if (!h) return;
  walkToHotspot(state, h);
  const t = tryTalk(state, h);
  if (t.lines.length > 0) openDialogue(state, t.speaker, t.lines);
}

// The cottage opening every shot shares: gather, feed the cat, win the key.
function cottageOpening(state) {
  doTake(state, 'cupboard'); // fish
  doTake(state, 'oilcan'); // oil
  doTake(state, 'desk'); // matches
  doTake(state, 'crankhook'); // crank
  doUse(state, 'cat', 'fish'); // key
}

// The cliff middle every later shot shares.
function cliffMiddle(state) {
  doGo(state, 'door'); // cottage -> cliff
  doTake(state, 'tidepool'); // rag
  doTake(state, 'pine'); // resin
}

// The boathouse detour the cliff/ending shots share: oil the rusted hinges,
// take the needle and the torn flag, mend the flag, hoist it on the pole.
function boathouseDetour(state) {
  doUse(state, 'boathousedoor', 'oil'); // oil the hinges
  doGo(state, 'boathousedoor'); // cliff -> boathouse
  doTake(state, 'toolrack'); // sail needle
  doTake(state, 'flagchest'); // torn storm flag
  doUse(state, 'workbench', 'needle'); // mend the flag
  doGo(state, 'backtocliff'); // boathouse -> cliff
  doUse(state, 'flagpole', 'flag'); // hoist the flag
}

// The quay detour the cliff/ending shots share: down the steps, take the
// harbour lantern and the mooring rope, light the lantern, tie the rope,
// ring the bell once — and climb back to the cliff with the harbour ready.
function quayDetour(state) {
  doGo(state, 'quaysteps'); // cliff -> quay
  doTake(state, 'shed'); // harbour lantern
  doTake(state, 'crates'); // mooring rope
  doUse(state, 'lanternpost', 'matches'); // light the harbour lantern
  doUse(state, 'mooringpost', 'rope'); // tie the mooring rope
  doUse(state, 'bell', null); // ring the bell — Mara answers from the Gullwing
  doGo(state, 'quaysteps'); // quay -> cliff
}

// The lamp room middle the lamp/ending shots share.
function lampMiddle(state) {
  doUse(state, 'lighthousedoor', 'key'); // unlock
  doGo(state, 'lighthousedoor'); // cliff -> lamp
  doUse(state, 'lens', 'resin'); // seal the crack
  doUse(state, 'lens', 'rag'); // polish it clear
  doUse(state, 'lamp', 'oil'); // fill the lamp
}

/** Stage `name` and return the state to paint, plus the screen to draw. */
export function stageShot(name, seed = SEED_DEFAULT) {
  const state = createState(seed);
  state.screen = 'play';
  if (name === 'cover') {
    cottageOpening(state);
    doTalk(state);
    return { state, screen: 'play' };
  }
  if (name === 'cliff') {
    cottageOpening(state);
    cliffMiddle(state);
    boathouseDetour(state);
    quayDetour(state);
    walkToHotspot(state, hotspotById(state.room, 'flagpole'));
    say(state, 'The storm flag snaps above the cliff, red against the dusk — and warm light climbs the steps from the quay below.');
    return { state, screen: 'play' };
  }
  if (name === 'lamp') {
    cottageOpening(state);
    cliffMiddle(state);
    lampMiddle(state);
    walkToHotspot(state, hotspotById(state.room, 'gears'));
    say(state, 'The lens is clear as creek water. One turn of the crank, and she’ll sing.');
    return { state, screen: 'play' };
  }
  if (name === 'ending') {
    cottageOpening(state);
    cliffMiddle(state);
    boathouseDetour(state);
    quayDetour(state);
    lampMiddle(state);
    doUse(state, 'gears', 'crank'); // wind the clockwork
    const r = doUse(state, 'lamp', 'matches'); // light the lamp
    if (r && r.lit) {
      state.ending = endingFor(state);
      state.screen = 'ending';
    }
    return { state, screen: 'ending' };
  }
  // Any other name is the cover.
  cottageOpening(state);
  doTalk(state);
  return { state, screen: 'play' };
}
