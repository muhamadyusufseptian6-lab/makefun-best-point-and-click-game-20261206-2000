// MARROWLIGHT v3 — puzzle rules.
// Every rule in the game lives here, as small functions over the state. The
// input layer only asks "what happens if the player does X here"; this file
// answers, mutates the state, and says what it cost. It never touches the DOM,
// so node can import it and play the whole game headlessly — which is how the
// tests prove the win path, the two endings and the move budget.
//
// Move costs: a room change costs 1, taking an item costs 1, a puzzle step
// that works costs 1. Looking, talking and failing cost nothing — the game
// never punishes curiosity, only the clock does.
import { ITEMS, ROOMS, BRAM_LINES, WREN_THOUGHTS } from './data.js';
import { addItem, hasItem, removeItem, spendMove, outOfMoves } from './state.js';

export function hotspotById(roomId, hotspotId) {
  const room = ROOMS[roomId];
  if (!room) return null;
  return room.hotspots.find((h) => h.id === hotspotId) || null;
}

// --------------------------------------------------------------- examine
export function examine(state, hotspot) {
  if (!hotspot) return { line: '' };
  // The sea and the window answer with the ship's distance, which the player
  // can only know by looking: a small reward for looking.
  if (hotspot.id === 'sea' || hotspot.id === 'window' || hotspot.id === 'gullwing') {
    const n = state.movesLeft;
    if (hotspot.id === 'gullwing' && state.flags.bellRung) {
      return { line: 'The Gullwing rides at anchor, her deck lantern still waving — Mara, waiting for the light.' };
    }
    return {
      line:
        n > 18
          ? 'The Gullwing is a grey smudge on the horizon, still an hour out.'
          : n > 9
            ? 'The Gullwing is rounding the outer rocks now. Not long.'
            : 'The Gullwing is at the point. If the lamp does not answer soon, it never will.',
    };
  }
  // The scene is worth re-reading: what you did changes what you see.
  if (hotspot.id === 'gulls' && state.flags.catFed) {
    return { line: 'The gulls circle lower now, eyeing the cat — who ate their fish, and knows it.' };
  }
  if (hotspot.id === 'winch' && state.flags.lampLit) {
    return { line: 'The old winch, rusted solid. It never lifted anything again — but the lamp did the lifting tonight.' };
  }
  if (hotspot.id === 'desk' && state.flags.candleLit && !state.flags.lampLit) {
    return {
      line: 'By candlelight you read the logbook’s last page, in Bram’s hand: “If the lamp fails, the town eats stores, not fish. Mara’s ship first. — B.”',
    };
  }
  // The boathouse door remembers whether its hinges were oiled.
  if (hotspot.id === 'boathousedoor' && state.flags.hingesOiled) {
    return { line: 'The boathouse door stands open on oiled hinges, salt air coming in off the water.' };
  }
  // The flagpole remembers the flag.
  if (hotspot.id === 'flagpole' && state.flags.flagHoisted) {
    return { line: 'The storm flag snaps above the cliff, red against the dusk. The Gullwing will see it before she sees the light.' };
  }
  // The cat followed you to the boathouse, and she remembers the flag too.
  if (hotspot.id === 'mischief') {
    return {
      line: state.flags.flagHoisted
        ? 'Mischief sits on the nets, purring at the flag she watched you mend. She supervised the whole thing, obviously.'
        : state.flags.catFed
          ? 'Mischief followed you here, black as the inside of the lamp, and curled up on the warm nets.'
          : 'Mischief is not here — she is back in the cottage, waiting for something. It smells of fish.',
    };
  }
  // The nets remember whether the cat has eaten.
  if (hotspot.id === 'nets' && state.flags.catFed) {
    return { line: 'Fishing nets, hung to dry — with a black cat asleep on them, full of dried fish and pleased with herself.' };
  }
  // The quay steps remember the harbour lantern burning below.
  if (hotspot.id === 'quaysteps' && state.room === 'cliff' && state.flags.harbourLanternLit) {
    return { line: 'Warm light comes up the steps from the quay — the harbour lantern burns below, gold over the grey water.' };
  }
  // The crates remember whether the cat has eaten: she sleeps on them now.
  if (hotspot.id === 'crates' && state.flags.catFed) {
    return { line: 'Crates of winter stores — with a black cat asleep on top, full of dried fish and pleased with herself. She followed you to the quay.' };
  }
  // The lantern post remembers its light.
  if (hotspot.id === 'lanternpost' && state.flags.harbourLanternLit) {
    return { line: 'The harbour lantern burns on its post, gold over the grey water. The Gullwing cannot miss it.' };
  }
  // The mooring post remembers its rope.
  if (hotspot.id === 'mooringpost' && state.flags.ropeTied) {
    return { line: 'The mooring rope sits snug on its post, ready for the Gullwing to come home to.' };
  }
  return { line: hotspot.examine || '' };
}

// --------------------------------------------------------------- take
export function tryTake(state, hotspot) {
  if (!hotspot || !hotspot.take) return { line: hotspot ? hotspot.examine : '', events: [] };
  const itemId = hotspot.take;
  const flagKey = itemId + 'Taken';
  const takenFlag =
    itemId === 'fish' ? 'fishTaken'
    : itemId === 'oil' ? 'oilTaken'
    : itemId === 'matches' ? 'matchesTaken'
    : itemId === 'crank' ? 'crankTaken'
    : itemId === 'resin' ? 'resinTaken'
    : itemId === 'rag' ? 'ragTaken'
    : flagKey;
  if (state.flags[takenFlag]) return { line: hotspot.takenLine || '', events: [] };
  if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
  state.flags[takenFlag] = true;
  addItem(state, itemId);
  state.log.push(`Took the ${ITEMS[itemId].name.toLowerCase()}.`);
  const result = { line: hotspot.takeLine || '', events: ['pickup'], cost: 1 };
  if (outOfMoves(state)) result.outOfMoves = true;
  return result;
}

// --------------------------------------------------------------- talk
// Bram remembers: the line he gives depends on the furthest milestone reached.
export function bramStage(state) {
  const f = state.flags;
  if (f.lampLit) return 'afterLamp';
  if (f.lensMended) return 'afterLens';
  if (f.harbourLanternLit) return 'afterQuay';
  if (f.flagHoisted) return 'afterFlag';
  if (f.hingesOiled) return 'afterBoathouse';
  if (f.catFed) return 'afterCat';
  return 'first';
}

export function tryTalk(state, hotspot) {
  if (!hotspot || hotspot.id !== 'bram') return { lines: [], speaker: '' };
  const stage = bramStage(state);
  let lines = BRAM_LINES[stage];
  // A keeper keeps a light, even a small one: Bram notices the candle.
  if (stage === 'first' && state.flags.candleLit) {
    lines = [...lines, 'You lit a candle. A keeper keeps a light, even a small one.'];
  }
  if (stage === 'first') state.flags.talkedBram = true;
  if (stage === 'afterCat') state.flags.talkedBramAfterCat = true;
  if (stage === 'afterBoathouse') state.flags.talkedBramAfterBoathouse = true;
  if (stage === 'afterFlag') state.flags.talkedBramAfterFlag = true;
  if (stage === 'afterQuay') state.flags.talkedBramAfterQuay = true;
  if (stage === 'afterLens') state.flags.talkedBramAfterLens = true;
  state.log.push('Talked to Old Bram.');
  return { lines, speaker: 'Old Bram', events: ['talk'] };
}

// --------------------------------------------------------------- use
// The heart of the game: item + hotspot. Puzzles are solved from the story —
// the fish goes to the cat because the cat is hungry, the resin to the lens
// because glass is mended with resin — never by combining everything with
// everything. A wrong pairing gets a story answer, not a punishment.
const WRONG_LINES = [
  'That does nothing here — except make Wren feel briefly clever, then briefly foolish.',
  'No. The {item} and the {hotspot} look at each other, unimpressed.',
  'Wren tries it. The {hotspot} declines, politely, in the manner of old wood and brass.',
];

export function tryUse(state, hotspot, itemId) {
  if (!hotspot) return { line: '', events: [] };
  const f = state.flags;
  const id = hotspot.id;

  // No item selected: a plain click on a usable hotspot.
  if (!itemId) {
    if (id === 'fireplace') {
      return { line: 'The fire pops and settles. It has burned in this grate for forty winters.', events: [] };
    }
    if (id === 'cat') {
      return {
        line: f.flagHoisted
          ? 'Mischief is asleep on the warm rug, dreaming of the flag she watched you mend.'
          : f.catFed
            ? 'Mischief is asleep on the warm rug, the brass key’s old hiding place now empty.'
            : 'Mischief watches you with green eyes. She is waiting for something. It smells of fish.',
        events: [],
      };
    }
    if (id === 'mischief') {
      return {
        line: f.flagHoisted
          ? 'Mischief sits on the nets, purring at the flag she watched you mend. She supervised the whole thing, obviously.'
          : f.catFed
            ? 'Mischief followed you here and curled up on the warm nets, full of dried fish.'
            : 'Mischief is not here — she is back in the cottage, waiting for something. It smells of fish.',
        events: [],
      };
    }
    if (id === 'flagpole') {
      return {
        line: f.flagHoisted
          ? 'The storm flag snaps above the cliff, red against the dusk. The Gullwing will see it before she sees the light.'
          : 'The flagpole stands bare against the dusk. The town’s storm flag belongs up there — if it were mended.',
        events: [],
      };
    }
    if (id === 'bell') {
      if (f.harbourLanternLit) {
        f.bellRung = true;
        state.log.push('Rang the harbour bell; the Gullwing answered.');
        return {
          line: 'You ring the bell twice. Far out on the water, a lantern on the Gullwing’s deck answers — two flashes. Mara.',
          events: [],
        };
      }
      return {
        line: 'You ring the bell once. Out on the water, nothing answers yet — the quay is still dark.',
        events: [],
      };
    }
    if (id === 'lanternpost') {
      return {
        line: f.harbourLanternLit
          ? 'The harbour lantern burns, gold over the grey water. The Gullwing cannot miss it.'
          : 'The post stands empty. Its lantern hangs in the shed — and a match would wake it.',
        events: [],
      };
    }
    if (id === 'mooringpost') {
      return {
        line: f.ropeTied
          ? 'The mooring rope sits snug on its post, ready for the Gullwing to come home to.'
          : 'A mooring post, iron-bound, its ring worn smooth. It waits for a rope — and a ship.',
        events: [],
      };
    }
    if (id === 'lens') {
      return {
        line: f.lensMended
          ? 'The lens is clear as creek water, ready to throw light halfway to the horizon.'
          : f.lensResined
            ? 'The resin holds the crack, cloudy and rough. It needs polishing — a rag would do.'
            : 'The great lens, cracked like a dropped plate. Light would scatter through that crack like gossip.',
        events: [],
      };
    }
    if (id === 'lamp') {
      if (f.lampLit) return { line: 'The lamp burns, steady and gold.', events: [] };
      if (f.lampFilled) return { line: 'Oil in the lamp. She only needs the crank — and a match.', events: [] };
      return { line: 'The oil lamp, dry as a bone, waiting under the lens like a held breath.', events: [] };
    }
    if (id === 'gears') {
      return {
        line: f.clockWound
          ? 'The clockwork ticks, slow as a heartbeat, turning the lens a fraction at a time.'
          : 'The clockwork, brass and patient, unwound. It needs the crank handle.',
        events: [],
      };
    }
    return { line: hotspot.examine || '', events: [] };
  }

  // Item selected: the story pairings, one by one.
  if (id === 'fireplace' && itemId === 'candle') {
    if (f.candleLit) return { line: 'The candle is already lit, burning small and steady.', events: [] };
    f.candleLit = true;
    state.log.push('Lit the candle at the fire.');
    return { line: 'You light the candle at the fire. A small, steady flame — enough to see by.', events: ['pickup'] };
  }
  // Puzzle 7 — a few drops of oil persuade the rusted boathouse hinges.
  // The oil can is not spent: a hinge takes drops, a lamp takes the can.
  if (id === 'boathousedoor' && itemId === 'oil') {
    if (f.hingesOiled) return { line: 'The hinges are oiled already. The door swings free.', events: [] };
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.hingesOiled = true;
    state.log.push('Oiled the boathouse door hinges.');
    const result = {
      line: 'You work oil into the hinges — a grind, a squeak, a sigh — and the boathouse door swings open.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  // Puzzle 8 — mend the torn storm flag at the workbench, with the sail needle.
  if (id === 'workbench' && itemId === 'needle') {
    if (f.flagMended) return { line: 'The flag is already mended, red and whole.', events: [] };
    if (!hasItem(state, 'flag')) {
      return { line: 'You hold the needle over the bench — but the flag is still in its chest. Bring it here to mend it.', events: [] };
    }
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.flagMended = true;
    state.log.push('Mended the storm flag.');
    const result = {
      line: 'You stitch the tear closed, slow and even, the way Bram taught you. The storm flag is whole again — red as your scarf.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  // Puzzle 9 — hoist the mended flag on the cliff flagpole, where the Gullwing
  // can see it. A torn flag would shred in the wind, so it refuses until mended.
  if (id === 'flagpole' && itemId === 'flag') {
    if (f.flagHoisted) return { line: 'The storm flag already flies, red against the dusk.', events: [] };
    if (!f.flagMended) {
      return { line: 'You start to hoist the flag — and stop. Torn as it is, the wind would shred it. It needs mending first — a needle, a bench.', events: [] };
    }
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.flagHoisted = true;
    removeItem(state, 'flag');
    state.log.push('Hoisted the storm flag.');
    const result = {
      line: 'You haul the flag up the pole, and it snaps open in the wind — red against the dusk, where the Gullwing cannot miss it.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  // Puzzle 10 — light the harbour lantern on its post, with a match. The
  // lantern stays in hand afterwards: a lit lamp is carried by its light,
  // not spent by it — and the Gullwing can see the quay is ready.
  if (id === 'lanternpost' && itemId === 'matches') {
    if (f.harbourLanternLit) return { line: 'The harbour lantern already burns, gold over the grey water.', events: [] };
    if (!hasItem(state, 'lantern')) {
      return { line: 'You strike a match at the empty post — nothing to light. The harbour lantern hangs in the shed.', events: [] };
    }
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.harbourLanternLit = true;
    state.log.push('Lit the harbour lantern.');
    const result = {
      line: 'You set the lantern on its post and strike a match. The wick catches — gold over the grey water, and the quay is lit.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  // Puzzle 11 — tie the mooring rope to its post, so the Gullwing has
  // somewhere to come home to. The rope is spent: it stays on the post.
  if (id === 'mooringpost' && itemId === 'rope') {
    if (f.ropeTied) return { line: 'The mooring rope already sits snug on its post.', events: [] };
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.ropeTied = true;
    removeItem(state, 'rope');
    state.log.push('Tied the mooring rope.');
    const result = {
      line: 'You haul the rope taut and knot it fast on the post, the way Bram taught you. The quay is ready to receive her.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  if (id === 'cat' && itemId === 'fish') {
    if (f.catFed) return { line: 'Mischief has had her fish. She is asleep, and not to be woken.', events: [] };
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.catFed = true;
    f.keyTaken = true;
    removeItem(state, 'fish');
    addItem(state, 'key');
    state.log.push('Fed Mischief; she gave up the brass key.');
    const result = {
      line: 'Mischief takes the fish, purrs once — and bats the brass key out from under the rug.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  if (id === 'lighthousedoor' && itemId === 'key') {
    if (f.doorUnlocked) return { line: 'The door stands open.', events: [] };
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.doorUnlocked = true;
    state.log.push('Unlocked the lighthouse door.');
    const result = {
      line: 'The key turns — rust, a grind, a clunk — and the lighthouse door swings open.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  if (id === 'lamp' && itemId === 'oil') {
    if (f.lampFilled) return { line: 'The lamp is already full.', events: [] };
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.lampFilled = true;
    removeItem(state, 'oil');
    state.log.push('Filled the lamp with oil.');
    const result = { line: 'You pour the oil in, slow and careful. The lamp drinks it down.', events: ['solve'], cost: 1 };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  if (id === 'lens' && itemId === 'resin') {
    if (f.lensMended) return { line: 'The lens is already mended, clear as creek water.', events: [] };
    if (f.lensResined) return { line: 'The resin is already on the crack. It needs polishing now — a rag.', events: [] };
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.lensResined = true;
    removeItem(state, 'resin');
    state.log.push('Sealed the lens crack with resin.');
    const result = {
      line: 'You press the resin into the crack. It holds — cloudy, rough, but holding.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  if (id === 'lens' && itemId === 'rag') {
    if (f.lensMended) return { line: 'The lens is already mended, clear as creek water.', events: [] };
    if (!f.lensResined) {
      return { line: 'You rub the rag over the crack. It stays cracked — the glass needs sealing first.', events: [] };
    }
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.lensMended = true;
    removeItem(state, 'rag');
    state.log.push('Polished the lens clear.');
    const result = {
      line: 'You polish, and polish — and the crack turns clear as creek water. The lens is mended.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  if (id === 'gears' && itemId === 'crank') {
    if (f.clockWound) return { line: 'The clockwork is already wound, ticking slow as a heartbeat.', events: [] };
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.clockWound = true;
    state.log.push('Wound the clockwork.');
    const result = {
      line: 'You fit the crank and wind — slow, the way Bram taught you. The clockwork wakes, ticking.',
      events: ['solve'], cost: 1,
    };
    if (outOfMoves(state)) result.outOfMoves = true;
    return result;
  }
  if (id === 'lamp' && itemId === 'matches') {
    if (f.lampLit) return { line: 'The lamp is already burning.', events: [] };
    if (!f.lampFilled) {
      return { line: 'You strike a match. The dry lamp hisses and dies. She needs oil first.', events: [] };
    }
    if (!spendMove(state)) return { line: '', events: [], outOfMoves: true };
    f.lampLit = true;
    removeItem(state, 'matches');
    state.log.push('Lit the lamp.');
    return { line: '', events: ['light'], cost: 1, lit: true };
  }
  if ((id === 'sea' || id === 'window') && itemId === 'watch') {
    return {
      line: state.movesLeft > 18
        ? 'The watch says 4:47 — stopped, like always. The Gullwing is still an hour out.'
        : 'The watch says 4:47 — stopped, like always. You count the moves instead. Not many left.',
      events: [],
    };
  }

  // A wrong pairing: a story answer, free, never a punishment.
  const itemName = ITEMS[itemId] ? ITEMS[itemId].name.toLowerCase() : itemId;
  const line = WRONG_LINES[(state.stepCount + itemId.length) % WRONG_LINES.length]
    .replace('{item}', itemName)
    .replace('{hotspot}', hotspot.label.toLowerCase());
  return { line, events: [] };
}

// --------------------------------------------------------------- go
export function tryGo(state, hotspot) {
  if (!hotspot || !hotspot.go) return { line: '', events: [], moved: false };
  // A locked door names its own key: the lighthouse wants the brass key, the
  // boathouse wants oiled hinges. `lockedFlag` says which flag opens it.
  if (hotspot.locked && !state.flags[hotspot.lockedFlag || 'doorUnlocked']) {
    return {
      line: hotspot.lockedLine || 'Locked.',
      events: [], moved: false,
    };
  }
  if (!spendMove(state)) return { line: '', events: [], outOfMoves: true, moved: false };
  const from = state.room;
  state.room = hotspot.go;
  state.wren.x = 640;
  state.wren.tx = 640;
  state.wren.walking = false;
  state.pendingAction = null;
  state.log.push(`Went from the ${from} to the ${hotspot.go}.`);
  const result = { line: '', events: [], moved: true, cost: 1, to: hotspot.go };
  if (outOfMoves(state)) result.outOfMoves = true;
  return result;
}

// --------------------------------------------------------------- endings
// Lighting the lamp ends the game. What ending you get is the story you built:
// a mended lens and a wound clockwork throw a true beam — but a true beam
// alone is not a welcome. Without the storm flag flying, the Gullwing holds
// off in the dark water: a partial light, and a ship that comes home a day late.
export function endingFor(state) {
  const f = state.flags;
  if (!f.lampLit) return null;
  if (f.lensMended && f.clockWound) {
    if (f.flagHoisted) {
      return {
        kind: 'saved',
        title: 'THE GULLWING TURNS',
        body: 'The beam sweeps the point, gold and true — and out on the grey water, the Gullwing turns for home. Mara is coming home, Wren. You lit the Marrowlight.'
          + ' The storm flag snaps above the cliff, red against the dusk — Mara saw it before she saw the light.'
          + (f.harbourLanternLit
            ? ' The harbour lantern burns on the quay, gold over the grey water.'
            : '')
          + (f.ropeTied
            ? ' The mooring rope waits on its post, and the Gullwing has somewhere to come home to.'
            : ''),
      };
    }
    return {
      kind: 'partial',
      title: 'THE GULLWING HESITATES',
      body: 'The beam sweeps the point, gold and true — but no storm flag flies above the cliff, and the Gullwing holds off in the dark water. She anchors till morning; Mara comes home a day late, the stores a day late, the winter a day harder. The light was true, Wren — but a light alone is not a welcome.'
        + (f.harbourLanternLit
          ? ' The harbour lantern burns on the quay, and the Gullwing’s own deck lantern answers it twice — she knows the harbour is ready, only the flag is missing.'
          : ''),
    };
  }
  if (!f.lensMended) {
    return {
      kind: 'scattered',
      title: 'THE LIGHT SCATTERS',
      body: 'The lamp burns — but the cracked lens throws the light in every direction at once, and none of it reaches the point. Out on the grey water, the Gullwing does not turn. The town loses its winter stores, and Mara with them.',
    };
  }
  return {
    kind: 'scattered',
    title: 'THE LIGHT STANDS STILL',
    body: 'The lamp burns bright through a mended lens — but the clockwork is unwound, and the beam stands fixed on one empty stretch of sea. The Gullwing rounds the point in darkness, and does not turn.',
  };
}

export function lateEnding() {
  return {
    kind: 'late',
    title: 'TOO LATE',
    body: 'The moves run out. Out on the grey water, the Gullwing rounds the point in darkness — no light to turn her home. The lamp is still dark, and Mara is still out there.',
  };
}

// Wren's thought-line when she first enters the lamp room, and after milestones.
export function lampRoomThought(state) {
  const f = state.flags;
  if (f.clockWound) return WREN_THOUGHTS.clockWound;
  if (f.lampFilled) return WREN_THOUGHTS.lampFilled;
  if (f.lensMended) return WREN_THOUGHTS.lensMended;
  return WREN_THOUGHTS.lampRoomFirst;
}

// Wren's thought-line in the boathouse, changing as the flag chain advances.
export function boathouseThought(state) {
  const f = state.flags;
  if (f.flagMended) return WREN_THOUGHTS.boathouseFlagMended;
  if (f.needleTaken) return WREN_THOUGHTS.boathouseNeedle;
  return WREN_THOUGHTS.boathouseFirst;
}

// Wren's thought-line on the quay, changing as the harbour is made ready.
export function quayThought(state) {
  const f = state.flags;
  if (f.harbourLanternLit && f.ropeTied) return WREN_THOUGHTS.quayReady;
  if (f.harbourLanternLit) return WREN_THOUGHTS.quayLanternLit;
  return WREN_THOUGHTS.quayFirst;
}
