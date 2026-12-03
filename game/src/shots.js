// The screenshot scenes behind ?shot=howto|play|streak|end. Each one plays the
// real rules forward from a fresh game, steered by a simple autopilot that
// types the correct letters through the same typeLetter() a player uses, so
// every frame is what a short game really looks like and the same seed always
// gives the same frame. The timer is frozen after staging, so the shot is
// stable and readable.
import { Game } from './game.js';

/** Type a whole word through the game's real input path. */
function typeWord(game, word) {
  for (const letter of word) game.typeLetter(letter);
}

/** Win the round in play, as if a player typed every letter right. */
function winRound(game, secondsLeft) {
  game.timeLeft = secondsLeft;
  typeWord(game, game.round.parts[0]);
  typeWord(game, game.round.parts[1]);
}

/**
 * Set `game` to the named scene and return whether the timer should freeze.
 * howto: the title screen. play: mid-game, round 2 half solved. streak: round 5
 * with a 4-win streak and a hint spent. end: the final screen after 8 wins.
 */
export function stageShot(game, name, seed) {
  game.reset(seed);
  if (name !== 'play' && name !== 'streak' && name !== 'end') {
    return true; // howto: title screen, nothing to play.
  }
  game.screen = 'playing';
  if (name === 'play') {
    winRound(game, 30);
    game.advance();
    typeWord(game, game.round.parts[0]);
    const second = game.round.parts[1];
    for (let i = 0; i < Math.min(4, second.length - 1); i += 1) game.typeLetter(second[i]);
    game.timeLeft = 31;
    return true;
  }
  if (name === 'streak') {
    for (let r = 0; r < 4; r += 1) {
      winRound(game, 28);
      game.advance();
    }
    typeWord(game, game.round.parts[0]);
    game.hint();
    game.timeLeft = 38;
    return true;
  }
  // end: win eight rounds, lose the last two, land on the final screen.
  for (let r = 0; r < 8; r += 1) {
    winRound(game, 25);
    game.advance();
  }
  for (let r = 0; r < 2; r += 1) {
    game.timeLeft = 0;
    game.failRound();
    game.advance();
  }
  return true;
}
