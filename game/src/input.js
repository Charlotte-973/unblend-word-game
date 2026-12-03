// UNBLEND keyboard controls: type letters, Backspace erases, Tab switches the
// word you are typing, H spends a hint, Enter starts / advances / replays.
export function bindKeyboard(game, renderer) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter') {
      event.preventDefault();
      if (game.screen === 'title') { game.screen = 'playing'; renderer.refresh(); }
      else if (game.screen === 'roundDone' || game.screen === 'roundFailed') game.advance();
      else if (game.screen === 'over') { game.reset(new Date().getTime()); renderer.refresh(); }
      return;
    }
    if (game.screen !== 'playing') return;
    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      renderer.handleAction(() => game.typeLetter(key.toUpperCase()));
    } else if (key === 'Backspace') {
      event.preventDefault();
      renderer.handleAction(() => { game.backspace(); return null; });
    } else if (key === 'Tab') {
      event.preventDefault();
      game.switchPart(1 - game.activePart);
      renderer.refresh();
    } else if (key === 'h' || key === 'H') {
      event.preventDefault();
      renderer.handleAction(() => game.hint());
    }
  });
}
