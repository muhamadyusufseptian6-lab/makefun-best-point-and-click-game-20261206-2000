// MARROWLIGHT v3 — boot and the one loop.
// Input is read every frame, the world advances in fixed 1/60 s steps, and the
// painter draws what is there. Three screens: title, play, ending. The HUD
// (objective, move counter, dialogue box, inventory strip, cursor chip) is DOM
// over the canvas, so its text stays crisp when the screenshots shrink.
//
// ?seed=N fixes the world. ?shot=cover|cliff|lamp|ending stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady —
// the kit starter's own screenshot contract, written fresh for this game.
// The game is also exposed as window.__marrowlight for play-testing.
import { STEP, SEED_DEFAULT, GAME_TITLE, GAME_TAGLINE, OBJECTIVE, MOVE_BUDGET } from './config.js';
import { createState, hasItem, puzzlesSolved, stateSummary } from './state.js';
import { ITEMS, ROOMS } from './data.js';
import { drawScene, drawItemIcon } from './paint.js';
import { stepWalk, walkTo } from './walk.js';
import { openDialogue, advanceDialogue, dialogueOpen, say, narrationVisible } from './dialogue.js';
import { examine, tryTake, tryUse, tryTalk, tryGo, endingFor, lateEnding, lampRoomThought, boathouseThought, quayThought, hotspotById } from './puzzles.js';
import { createInput, hotspotAt } from './input.js';
import { clickSound, pickupSound, solveSound, failSound, gullSound, endingSound, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED_DEFAULT;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const movesEl = document.getElementById('moves');
const roomEl = document.getElementById('room');
const dialogueEl = document.getElementById('dialogue');
const dialogueSpeakerEl = document.getElementById('dialogue-speaker');
const dialogueTextEl = document.getElementById('dialogue-text');
const narrationEl = document.getElementById('narration');
const inventoryEl = document.getElementById('inventory');
const chipEl = document.getElementById('cursor-chip');
const titleScreenEl = document.getElementById('title-screen');
const endingScreenEl = document.getElementById('ending-screen');
const endingTitleEl = document.getElementById('ending-title');
const endingBodyEl = document.getElementById('ending-body');
const endingStatsEl = document.getElementById('ending-stats');
const helpEl = document.getElementById('help');

const state = createState(seed);
let hoverId = null;
let helpOpen = false;
// Tab-cycling: the hotspot the keyboard has selected, if any. The mouse clears
// it the moment it moves, so the two never fight over the cursor chip.
let tabSelected = null;
let tabIndex = -1;

function announce(message) {
  status.textContent = message;
}

// ------------------------------------------------------------ HUD
function renderInventory() {
  inventoryEl.innerHTML = '';
  state.inventory.forEach((itemId, index) => {
    const item = ITEMS[itemId];
    const slot = document.createElement('button');
    slot.className = 'slot' + (state.selectedItem === itemId ? ' selected' : '');
    slot.type = 'button';
    slot.setAttribute('aria-label', `${item.name}. ${item.blurb}`);
    slot.title = `${item.name} — ${item.blurb}`;
    const icon = document.createElement('canvas');
    icon.width = 44;
    icon.height = 44;
    drawItemIcon(icon.getContext('2d'), itemId, 44);
    const label = document.createElement('span');
    label.className = 'slot-label';
    label.textContent = item.name;
    const key = document.createElement('span');
    key.className = 'slot-key';
    key.textContent = index < 9 ? String(index + 1) : index === 9 ? '0' : ['Q', 'W', 'E'][index - 10];
    slot.append(icon, label, key);
    slot.addEventListener('click', () => selectItem(itemId));
    inventoryEl.append(slot);
  });
  // Empty slots keep the strip's shape honest about what is left to find.
  for (let i = state.inventory.length; i < 13; i += 1) {
    const empty = document.createElement('div');
    empty.className = 'slot empty';
    empty.setAttribute('aria-hidden', 'true');
    inventoryEl.append(empty);
  }
}

function selectItem(itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  clickSound();
  renderInventory();
  announce(state.selectedItem ? `${ITEMS[itemId].name} selected. Click a hotspot to use it.` : 'Nothing selected.');
}

function renderHud() {
  movesEl.textContent = `GULLWING IN ${state.movesLeft} MOVES`;
  movesEl.classList.toggle('urgent', state.movesLeft <= 6);
  roomEl.textContent = ROOMS[state.room].name;
  if (state.dialogue) {
    dialogueEl.hidden = false;
    dialogueSpeakerEl.textContent = state.dialogue.speaker;
    dialogueTextEl.textContent = state.dialogue.lines[state.dialogue.index];
  } else {
    dialogueEl.hidden = true;
  }
  if (narrationVisible(state)) {
    narrationEl.hidden = false;
    narrationEl.textContent = state.narration;
  } else {
    narrationEl.hidden = true;
  }
}

function showEnding(ending) {
  state.ending = ending;
  state.screen = 'ending';
  endingTitleEl.textContent = ending.title;
  endingBodyEl.textContent = ending.body;
  endingStatsEl.textContent =
    `Puzzles solved ${puzzlesSolved(state)} of 11 · Keepsakes found ${state.found.length} of 13 · ` +
    `Moves left ${state.movesLeft} of ${MOVE_BUDGET} · ${state.log.length} deeds in the log`;
  endingScreenEl.hidden = false;
  titleScreenEl.hidden = true;
  endingSound(ending.kind === 'saved');
  announce(`${ending.title}. ${ending.body}`);
}

// ------------------------------------------------------------ actions
// One funnel for everything the player (or the shot stage) asks Wren to do.
// She walks to the stand point first; the action runs on arrival.
function requestAction(hotspot, itemId) {
  if (state.screen !== 'play' || dialogueOpen(state)) return;
  if (!hotspot) return;
  const pending = { kind: hotspot.verb, hotspotId: hotspot.id, itemId: itemId || null };
  walkTo(state, hotspot.stand, pending);
}

function runPendingAction() {
  const pending = state.pendingAction;
  state.pendingAction = null;
  if (!pending) return;
  const hotspot = hotspotById(state.room, pending.hotspotId);
  if (!hotspot) return;
  // An item in hand beats the hotspot's own verb: the player means "use this
  // on that" — the key on the lighthouse door, the fish on the cat — whatever
  // the hotspot would do on its own. puzzles.js decides what the pairing does.
  if (pending.itemId) {
    const r = tryUse(state, hotspot, pending.itemId);
    state.selectedItem = null;
    renderInventory();
    if (r.line) say(state, r.line);
    if (r.events.includes('solve')) solveSound();
    else if (r.events.includes('pickup')) pickupSound();
    else if (r.line) failSound();
    if (r.lit) {
      const ending = endingFor(state);
      if (ending) return showEnding(ending);
    }
    if (r.outOfMoves) return showEnding(lateEnding());
    return;
  }
  if (pending.kind === 'talk') {
    const t = tryTalk(state, hotspot);
    if (t.lines.length > 0) {
      openDialogue(state, t.speaker, t.lines);
      clickSound();
    }
    return;
  }
  if (pending.kind === 'take') {
    const r = tryTake(state, hotspot);
    if (r.line) say(state, r.line);
    if (r.events.includes('pickup')) pickupSound();
    if (r.outOfMoves) return showEnding(lateEnding());
    renderInventory();
    return;
  }
  if (pending.kind === 'go') {
    const r = tryGo(state, hotspot);
    if (r.line) say(state, r.line);
    if (r.moved) {
      clickSound();
      tabSelected = null;
      tabIndex = -1;
      hoverId = null;
      if (state.room === 'lamp' && !state.flags.lampLit) say(state, lampRoomThought(state), 480);
      if (state.room === 'boathouse') say(state, boathouseThought(state), 480);
      if (state.room === 'quay') say(state, quayThought(state), 480);
      if (r.outOfMoves) return showEnding(lateEnding());
    } else if (r.line) {
      failSound();
    }
    return;
  }
  // look / use with bare hands
  if (hotspot.id === 'gulls') gullSound();
  const r = hotspot.verb === 'look' ? examine(state, hotspot) : tryUse(state, hotspot, null);
  if (r.line) say(state, r.line);
  if (r.events && r.events.includes('solve')) solveSound();
  if (r.outOfMoves) return showEnding(lateEnding());
}

function onCanvasClick(x, y) {
  if (state.screen !== 'play') return;
  if (dialogueOpen(state)) {
    advanceDialogue(state);
    clickSound();
    renderHud();
    return;
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    requestAction(hotspot, state.selectedItem);
    return;
  }
  // Bare floor: just walk. The chip said Walk, and Walk is what she does.
  state.selectedItem = null;
  tabSelected = null;
  tabIndex = -1;
  renderInventory();
  walkTo(state, x, null);
}

// ------------------------------------------------------------ loop
function step() {
  state.stepCount += 1;
  if (stepWalk(state)) runPendingAction();
  if (state.room === 'cliff' && state.stepCount % 600 === 0) gullSound();
}

function frame(now) {
  requestAnimationFrame(frame);
  if (state.screen !== 'play') {
    drawScene(ctx, state, hoverId);
    return;
  }
  step();
  drawScene(ctx, state, hoverId);
  renderHud();
}

// ------------------------------------------------------------ shot mode
function runShot(name) {
  const staged = stageShot(name, seed);
  Object.assign(state, staged.state);
  state.screen = staged.screen;
  renderInventory();
  renderHud();
  if (staged.screen === 'ending' && staged.state.ending) {
    showEnding(staged.state.ending);
  } else {
    titleScreenEl.hidden = true;
  }
  let painted = 0;
  function paint() {
    drawScene(ctx, state, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// ------------------------------------------------------------ live game
function runGame() {
  const input = createInput(canvas, {
    state,
    onHover: (hover, mouse) => {
      hoverId = hover.hotspot ? hover.hotspot.id : null;
      tabSelected = null;
      tabIndex = -1;
      if (mouse.x < 0) {
        chipEl.hidden = true;
        return;
      }
      chipEl.hidden = false;
      const itemName = state.selectedItem ? ITEMS[state.selectedItem].name : '';
      chipEl.textContent = itemName && hover.hotspot ? `Use ${itemName} on ${hover.label}` : hover.label ? `${hover.verb} — ${hover.label}` : hover.verb;
      chipEl.style.left = `${mouse.x + 14}px`;
      chipEl.style.top = `${mouse.y + 14}px`;
    },
    onTab: () => {
      if (state.screen !== 'play' || dialogueOpen(state)) return;
      const available = ROOMS[state.room].hotspots.filter((h) => !state.flags[`${h.take}Taken`]);
      if (available.length === 0) return;
      tabIndex = (tabIndex + 1) % available.length;
      tabSelected = available[tabIndex];
      hoverId = tabSelected.id;
      chipEl.hidden = false;
      const itemName = state.selectedItem ? ITEMS[state.selectedItem].name : '';
      chipEl.textContent = itemName ? `Use ${itemName} on ${tabSelected.label}` : `${tabSelected.verb} — ${tabSelected.label}`;
      chipEl.style.left = `${tabSelected.x + tabSelected.w / 2 + 10}px`;
      chipEl.style.top = `${tabSelected.y + tabSelected.h / 2}px`;
      clickSound();
    },
    onUse: () => {
      if (state.screen === 'title') {
        startGame();
        return;
      }
      if (state.screen === 'ending') return;
      if (dialogueOpen(state)) {
        advanceDialogue(state);
        clickSound();
        renderHud();
        return;
      }
      if (tabSelected) requestAction(tabSelected, state.selectedItem);
    },
    onClick: (x, y) => onCanvasClick(x, y),
    onSelectSlot: (index) => {
      if (index < state.inventory.length) selectItem(state.inventory[index]);
    },
    onEscape: () => {
      if (dialogueOpen(state)) {
        advanceDialogue(state);
        renderHud();
      } else if (state.selectedItem) {
        state.selectedItem = null;
        renderInventory();
      }
    },
    onHelp: () => {
      helpOpen = !helpOpen;
      helpEl.hidden = !helpOpen;
    },
    onMute: () => {
      setMuted(!isMuted());
      announce(isMuted() ? 'Sound off.' : 'Sound on.');
    },
    onAdvance: () => {
      if (state.screen === 'title') {
        startGame();
        return;
      }
      if (state.screen === 'ending') return;
      if (dialogueOpen(state)) {
        advanceDialogue(state);
        clickSound();
        renderHud();
      }
    },
    onWalk: () => {},
  });

  document.getElementById('begin').addEventListener('click', startGame);
  document.getElementById('restart').addEventListener('click', () => window.location.reload());
  document.getElementById('help-close').addEventListener('click', () => {
    helpOpen = false;
    helpEl.hidden = true;
  });
  document.getElementById('ending-restart').addEventListener('click', () => window.location.reload());

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) drawScene(ctx, state, hoverId);
  });

  renderInventory();
  renderHud();
  announce(`${GAME_TITLE}. ${OBJECTIVE} Click Begin, or press Space.`);
  requestAnimationFrame(frame);
  return input;
}

function startGame() {
  if (state.screen !== 'title') return;
  state.screen = 'play';
  titleScreenEl.hidden = true;
  clickSound();
  say(state, 'The lamp’s been dark since the gale. Bram is waiting by the fire — and the Gullwing is coming.', 480);
  announce('Playing. The Gullwing rounds the point in 30 moves.');
}

// Title screen text, set from the config so the page and the code agree.
document.getElementById('title-name').textContent = GAME_TITLE;
document.getElementById('title-tagline').textContent = GAME_TAGLINE;
document.getElementById('objective').textContent = OBJECTIVE;

// For play-testing: the whole game, readable from the console or a driver.
window.__marrowlight = { state, summary: () => stateSummary(state) };

if (shot) runShot(shot);
else runGame();
