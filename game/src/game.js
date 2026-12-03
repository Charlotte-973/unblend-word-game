// UNBLEND game state: rounds, scoring, timer, hints and streaks. No DOM here —
// render.js draws whatever this holds, input.js feeds it keystrokes.
import { ROUNDS_PER_GAME, RANKS, pickRounds } from './words.js';

export const ROUND_SECONDS = 45;
export const BASE_POINTS = 100;
export const HINT_COST = 20;
export const HINTS_PER_GAME = 3;
export const WRONG_LETTER_COST = 3;

/** Small seeded RNG (mulberry32) so screenshot scenes replay exactly. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Game {
  constructor() {
    this.best = Number(localStorage.getItem('unblend-best') || 0);
    this.reset(new Date().getTime());
  }

  reset(seed) {
    const random = seededRandom(seed);
    this.rounds = pickRounds(random);
    this.roundIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.wonRounds = 0;
    this.hintsLeft = HINTS_PER_GAME;
    this.mistakes = 0;
    this.lettersTyped = 0;
    this.lettersCorrect = 0;
    this.roundPoints = null;
    this.startRound();
    this.screen = 'title';
  }

  get round() { return this.rounds[this.roundIndex]; }
  get roundNumber() { return this.roundIndex + 1; }

  startRound() {
    const word = this.round;
    this.typed = [Array(word.parts[0].length).fill(null), Array(word.parts[1].length).fill(null)];
    this.hinted = [Array(word.parts[0].length).fill(false), Array(word.parts[1].length).fill(false)];
    this.ghost = [Array(word.parts[0].length).fill(false), Array(word.parts[1].length).fill(false)];
    this.activePart = 0;
    this.timeLeft = ROUND_SECONDS;
    this.roundPoints = null;
    this.screen = 'playing';
  }

  /** The letter the active part expects at its next empty slot, or null when full. */
  nextExpected() {
    const part = this.activePart;
    const word = this.round.parts[part];
    const slot = this.typed[part].indexOf(null);
    return slot === -1 ? null : word[slot];
  }

  partComplete(part) { return this.typed[part].indexOf(null) === -1; }

  typeLetter(letter) {
    if (this.screen !== 'playing') return null;
    const part = this.activePart;
    const word = this.round.parts[part];
    const slot = this.typed[part].indexOf(null);
    if (slot === -1) return null;
    this.lettersTyped += 1;
    if (letter === word[slot]) {
      this.typed[part][slot] = letter;
      this.lettersCorrect += 1;
      if (this.partComplete(part)) {
        if (!this.partComplete(1 - part)) this.activePart = 1 - part;
        else return this.winRound();
      }
      return { ok: true, part, slot };
    }
    this.mistakes += 1;
    this.score = Math.max(0, this.score - WRONG_LETTER_COST);
    return { ok: false, part, slot };
  }

  backspace() {
    if (this.screen !== 'playing') return;
    const part = this.activePart;
    let slot = this.typed[part].lastIndexOf(null);
    slot = slot === -1 ? this.typed[part].length - 1 : slot - 1;
    if (slot < 0) {
      if (this.typed[1 - part].some((l) => l !== null)) this.activePart = 1 - part;
      return;
    }
    if (!this.hinted[part][slot]) this.typed[part][slot] = null;
  }

  switchPart(part) {
    if (this.screen !== 'playing') return;
    this.activePart = part;
  }

  /** Reveal the next unrevealed letter of the first incomplete part. */
  hint() {
    if (this.screen !== 'playing' || this.hintsLeft <= 0) return null;
    for (const part of [this.activePart, 1 - this.activePart]) {
      const slot = this.typed[part].indexOf(null);
      if (slot === -1) continue;
      this.typed[part][slot] = this.round.parts[part][slot];
      this.hinted[part][slot] = true;
      this.hintsLeft -= 1;
      this.score = Math.max(0, this.score - HINT_COST);
      this.lettersCorrect += 1;
      if (this.partComplete(part)) {
        if (!this.partComplete(1 - part)) this.activePart = 1 - part;
        else return this.winRound();
      }
      return { ok: true, part, slot, hint: true };
    }
    return null;
  }

  winRound() {
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.wonRounds += 1;
    const timeBonus = Math.ceil(this.timeLeft) * 2;
    const streakBonus = (this.streak - 1) * 15;
    const total = BASE_POINTS + timeBonus + streakBonus;
    this.score += total;
    this.roundPoints = { base: BASE_POINTS, time: timeBonus, streak: streakBonus, total };
    this.screen = 'roundDone';
    return { ok: true, won: true, points: this.roundPoints };
  }

  failRound() {
    // Fill the unsolved slots with the answers as ghost letters, so the player
    // can see what the blend was made of instead of staring at empty tiles.
    for (let part = 0; part < 2; part += 1) {
      for (let i = 0; i < this.round.parts[part].length; i += 1) {
        if (this.typed[part][i] === null) {
          this.typed[part][i] = this.round.parts[part][i];
          this.ghost[part][i] = true;
        }
      }
    }
    this.streak = 0;
    this.screen = 'roundFailed';
  }

  tick(dt) {
    if (this.screen !== 'playing') return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.failRound();
    }
  }

  advance() {
    this.roundIndex += 1;
    if (this.roundIndex >= ROUNDS_PER_GAME) {
      this.screen = 'over';
      if (this.score > this.best) {
        this.best = this.score;
        localStorage.setItem('unblend-best', String(this.best));
      }
    } else {
      this.startRound();
    }
  }

  rank() {
    return RANKS.find((r) => this.score >= r.min);
  }

  accuracy() {
    return this.lettersTyped === 0 ? 100 : Math.round((this.lettersCorrect / this.lettersTyped) * 100);
  }
}
