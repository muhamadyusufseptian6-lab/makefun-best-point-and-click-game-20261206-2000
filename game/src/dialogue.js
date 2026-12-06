// MARROWLIGHT v3 — dialogue.
// The dialogue box is state, not DOM: who is speaking, which lines, where the
// player is in them. The main loop renders the box and advances it on click or
// Space. Lines are short — one voice per line, one beat per line — and Bram's
// lines come from puzzles.js, which picks them by what he remembers.
export function openDialogue(state, speaker, lines) {
  if (!lines || lines.length === 0) return false;
  state.dialogue = { speaker, lines: lines.slice(), index: 0 };
  return true;
}

export function currentLine(state) {
  if (!state.dialogue) return null;
  return { speaker: state.dialogue.speaker, text: state.dialogue.lines[state.dialogue.index] };
}

/**
 * Advance the dialogue. Returns 'more' while lines remain, 'done' when the
 * box closes. While a dialogue is open the game waits: the player is never
 * left waiting on anything else, and the clock never runs during a talk.
 */
export function advanceDialogue(state) {
  if (!state.dialogue) return 'done';
  if (state.dialogue.index < state.dialogue.lines.length - 1) {
    state.dialogue.index += 1;
    return 'more';
  }
  state.dialogue = null;
  return 'done';
}

export function dialogueOpen(state) {
  return state.dialogue !== null;
}

/** A narration line under the scene, shown for a fixed number of steps. */
export function say(state, text, steps = 360) {
  state.narration = text;
  state.narrationUntilStep = state.stepCount + steps;
}

export function narrationVisible(state) {
  return state.narration !== '' && state.stepCount <= state.narrationUntilStep;
}
