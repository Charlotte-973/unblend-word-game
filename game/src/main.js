// UNBLEND bootstrap: wire the game, the renderer, the keyboard and the clock.
// ?shot=howto|play|streak|end&seed=N stages a screenshot scene instead of a
// fresh game, with the timer frozen so the frame is stable.
import { Game } from './game.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { bindKeyboard } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const game = new Game();
const sound = createSound();
const renderer = createRenderer(document.getElementById('app'), game, sound);
bindKeyboard(game, renderer);
// Test hook: lets a headless playthrough drive the game (start, type, fail).
window.__UNBLEND_GAME = game;

let frozen = false;
if (shot) {
  frozen = stageShot(game, shot, seed);
  window.__UNBLEND_SHOT = shot;
}
renderer.refresh();

// The clock: ticks the round timer, and moves the game on a beat after a
// round ends so the player can read what happened.
let last = performance.now();
let screenSince = last;
let lastScreen = game.screen;
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (game.screen !== lastScreen) {
    if (game.screen === 'roundFailed') sound.lose();
    screenSince = now;
    lastScreen = game.screen;
    renderer.refresh();
  }
  if (!frozen && game.screen === 'playing') {
    game.tick(dt);
    renderer.refresh();
  }
  if (!frozen && game.screen === 'roundDone' && now - screenSince > 1400) {
    game.advance();
    renderer.refresh();
  }
  if (!frozen && game.screen === 'roundFailed' && now - screenSince > 2200) {
    game.advance();
    renderer.refresh();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
