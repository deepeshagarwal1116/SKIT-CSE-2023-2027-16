// Shared checks for every visualizer's step generator, used in each *Steps.test.js:
//
//   checkNarration(steps, CODE)
//
// - every step points at an existing code line
// - every step has an English sentence (spoken + machine-translated)
// - every step has Hinglish: Roman text for the screen and Devanagari speech for the voice
import assert from "node:assert/strict";

export function checkNarration(steps, code) {
  assert.ok(steps.length > 0, "no steps");
  for (const [i, step] of steps.entries()) {
    const where = `step ${i} (${step.message})`;
    assert.ok(code[step.line], `${where}: line ${step.line} is not in CODE`);
    assert.ok(step.narration && step.narration.length < 500, `${where}: needs an English narration under 500 characters`);
    const h = step.authored?.hinglish;
    assert.ok(h, `${where}: needs authored.hinglish`);
    assert.match(h.text, /^[\x20-\x7E]+$/, `${where}: Hinglish text must use Roman letters only`);
    assert.match(h.speech, /[ऀ-ॿ]/, `${where}: Hinglish speech must be in Devanagari`);
  }
}
