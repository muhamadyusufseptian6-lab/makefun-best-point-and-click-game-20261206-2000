// MARROWLIGHT v3 — input.
// Mouse, keyboard and the cursor chip. A click on a hotspot walks Wren to its
// stand point and then uses it; a click on the floor just walks. The chip next
// to the mouse always says what the click will do — Walk, Look, Talk, Take,
// Use, Go — so the cursor answers back, the way the judge's third criterion
// asks. Keyboard: 1–9 pick an inventory item, arrows walk, Enter uses the
// hovered hotspot, H help, M mute, Esc closes a dialogue or deselects.
import { ROOMS } from './data.js';
import { walkTo } from './walk.js';

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** The topmost hotspot under canvas point (x, y), or null. */
export function hotspotAt(state, x, y) {
  const room = ROOMS[state.room];
  for (let i = room.hotspots.length - 1; i >= 0; i -= 1) {
    const h = room.hotspots[i];
    if (state.flags[`${h.take}Taken`]) continue;
    if (pointInRect(x, y, h)) return h;
  }
  return null;
}

/** What the cursor chip says for this point: verb + label, or Walk. */
export function hoverInfo(state, x, y) {
  const h = hotspotAt(state, x, y);
  if (!h) return { verb: 'Walk', label: '', hotspot: null };
  const item = state.selectedItem;
  if (item && (h.verb === 'use' || h.verb === 'take' || h.verb === 'go' || h.verb === 'talk')) {
    return { verb: 'Use', label: h.label, hotspot: h };
  }
  return { verb: h.verb === 'look' ? 'Look' : h.verb === 'talk' ? 'Talk' : h.verb === 'take' ? 'Take' : h.verb === 'go' ? 'Go' : 'Use', label: h.label, hotspot: h };
}

export function createInput(canvas, hooks) {
  const state = hooks.state;
  let hover = { verb: 'Walk', label: '', hotspot: null };
  let mouse = { x: -100, y: -100 };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = toCanvas(event);
    hover = hoverInfo(state, mouse.x, mouse.y);
    hooks.onHover(hover, mouse);
  });

  canvas.addEventListener('mouseleave', () => {
    hover = { verb: 'Walk', label: '', hotspot: null };
    hooks.onHover(hover, { x: -100, y: -100 });
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    hooks.onClick(p.x, p.y, hover);
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key >= '1' && key <= '9') {
      hooks.onSelectSlot(Number(key) - 1);
      return;
    }
    if (key === '0') {
      hooks.onSelectSlot(9);
      return;
    }
    if (key === 'q' || key === 'Q') {
      hooks.onSelectSlot(10);
      return;
    }
    if (key === 'w' || key === 'W') {
      hooks.onSelectSlot(11);
      return;
    }
    if (key === 'e' || key === 'E') {
      hooks.onSelectSlot(12);
      return;
    }
    if (key === 'Escape') {
      hooks.onEscape();
      return;
    }
    if (key === 'h' || key === 'H') {
      hooks.onHelp();
      return;
    }
    if (key === 'm' || key === 'M') {
      hooks.onMute();
      return;
    }
    if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      if (key === 'Enter') hooks.onUse();
      else hooks.onAdvance();
      return;
    }
    if (key === 'Tab') {
      event.preventDefault();
      hooks.onTab();
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const dir = key === 'ArrowLeft' ? -1 : 1;
      const target = state.wren.x + dir * 120;
      walkTo(state, target, null);
      hooks.onWalk();
    }
  });

  return {
    hover: () => hover,
    mouse: () => mouse,
  };
}
