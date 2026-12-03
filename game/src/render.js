// UNBLEND renderer: builds the DOM once, then redraws it from the game state.
// Screens: title (how to play), playing, roundDone, roundFailed, over.
import { ROUND_SECONDS, WRONG_LETTER_COST } from './game.js';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** Inline blender mark: two words in, one word out. */
export const BLENDER_SVG = `<svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
  <path d="M18 6h28l-4 34H22L18 6z" fill="#ff6b35"/>
  <path d="M16 4h32v6H16z" fill="#1f1b16"/>
  <path d="M24 40h16l2 12a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3l2-12z" fill="#1f1b16"/>
  <text x="32" y="26" font-size="15" font-weight="900" text-anchor="middle" fill="#fff6e5" font-family="Arial, sans-serif">A+B</text>
</svg>`;

export function createRenderer(root, game, sound) {
  root.innerHTML = `
    <header class="topbar">
      <div class="brand">${BLENDER_SVG}<div><div class="logo">UNBLEND</div><div class="tagline">two words in, one word out — pull them apart</div></div></div>
      <div class="chips">
        <div class="chip">SCORE <b id="score">0</b></div>
        <div class="chip">STREAK <b id="streak">0</b></div>
        <div class="chip">BEST <b id="best">${game.best}</b></div>
      </div>
    </header>
    <main id="stage"></main>
    <footer class="foot">UNBLEND — an original word game · type, or tap the keys below · H = hint</footer>`;

  const stage = root.querySelector('#stage');
  let lastScreen = '';

  /** Build the title screen: the rules, the controls and the twist, on screen. */
  function titleScreen() {
    return `<section class="screen title-screen">
      <h1>UNBLEND</h1>
      <p class="pitch">Every word on screen is <b>two words smashed together</b>.<br>Your job: pull them apart again.</p>
      <div class="howto">
        <div class="howto-step"><span class="howto-num">1</span><p><b>Read the blend.</b> A smashed word and its clue appear in the jar.</p></div>
        <div class="howto-step"><span class="howto-num">2</span><p><b>Type the two words it was made from.</b> Letters light up green as you get them right.</p></div>
        <div class="howto-step"><span class="howto-num">3</span><p><b>Beat the clock.</b> 45 seconds a round, 10 rounds a game. Streaks multiply your points.</p></div>
      </div>
      <div class="example">
        <div class="example-blend">BRUNCH</div>
        <div class="example-eq">=</div>
        <div class="example-parts"><span class="mini-word">BREAKFAST</span><span class="mini-plus">+</span><span class="mini-word">LUNCH</span></div>
        <p class="example-clue">“A meal that cannot decide if it is morning or noon.”</p>
      </div>
      <p class="controls"><b>Controls:</b> type letters · <kbd>Backspace</kbd> erase · <kbd>Tab</kbd> switch word · <kbd>H</kbd> hint (−20 pts, 3 a game) · click the on-screen keys or a word row</p>
      <button id="startBtn" class="big-btn">START BLENDING</button>
      <p class="best-line">Best score: <b id="titleBest">${game.best}</b></p>
    </section>`;
  }

  /** One row of letter tiles for a source word. */
  function wordRow(part) {
    const word = game.round.parts[part];
    const tiles = game.typed[part].map((letter, i) => {
      const classes = ['tile'];
      if (letter !== null) classes.push(game.ghost[part][i] ? 'ghost' : game.hinted[part][i] ? 'hinted' : 'filled');
      if (game.partComplete(part) && !game.ghost[part].some(Boolean)) classes.push('locked');
      return `<span class="${classes.join(' ')}" data-part="${part}" data-slot="${i}">${letter ?? ''}</span>`;
    }).join('');
    const active = game.activePart === part && game.screen === 'playing';
    return `<div class="word-row${active ? ' active' : ''}" data-part="${part}">
      <span class="word-label">WORD ${part + 1}</span>
      <span class="tiles">${tiles}</span>
      <span class="word-len">${word.length} letters</span>
    </div>`;
  }

  function playScreen() {
    const pct = Math.max(0, (game.timeLeft / ROUND_SECONDS) * 100);
    const low = game.timeLeft <= 10 ? ' low' : '';
    return `<section class="screen play-screen">
      <div class="round-line"><span>ROUND ${game.roundNumber} / 10</span><span class="round-tier">TIER ${game.roundNumber <= 3 ? 1 : game.roundNumber <= 7 ? 2 : 3}</span></div>
      <div class="timer"><div class="timer-fill${low}" style="width:${pct}%"></div><span class="timer-text">${Math.ceil(game.timeLeft)}s</span></div>
      <div class="jar">
        <div class="jar-label">THE BLEND</div>
        <div class="blend">${game.round.blend}</div>
        <div class="clue">“${game.round.clue}”</div>
      </div>
      <div class="words">${wordRow(0)}${wordRow(1)}</div>
      <div class="play-actions">
        <button id="hintBtn" class="hint-btn" ${game.hintsLeft === 0 ? 'disabled' : ''}>💡 HINT (−20) · ${game.hintsLeft} left</button>
        <span class="play-tip">Type the letters — green means right.</span>
      </div>
      <div class="keyboard">${KEY_ROWS.map((row) => `<div class="key-row">${[...row].map((k) => `<button class="key" data-key="${k}">${k}</button>`).join('')}${row === 'ZXCVBNM' ? '<button class="key wide" data-key="BACK">⌫</button>' : ''}</div>`).join('')}</div>
      <div id="banner" class="banner"></div>
      <div id="floater" class="floater"></div>
    </section>`;
  }

  /** The end-of-game screen: score, stats and a rank title. */
  function endScreen() {
    const rank = game.rank();
    return `<section class="screen end-screen">
      <div class="end-kicker">GAME OVER</div>
      <h2>${rank.title}</h2>
      <p class="rank-line">${rank.line}</p>
      <div class="final-score">${game.score}<span> points</span></div>
      <div class="stats">
        <div class="stat"><b>${game.wonRounds} / 10</b><span>rounds unblended</span></div>
        <div class="stat"><b>${game.bestStreak}</b><span>best streak</span></div>
        <div class="stat"><b>${game.accuracy()}%</b><span>letter accuracy</span></div>
        <div class="stat"><b>${game.mistakes}</b><span>wrong letters</span></div>
      </div>
      <button id="againBtn" class="big-btn">PLAY AGAIN</button>
      <p class="best-line">Best score: <b>${game.best}</b></p>
    </section>`;
  }

  function roundBanner() {
    if (game.screen === 'roundDone' && game.roundPoints) {
      const p = game.roundPoints;
      return `<div class="banner-card win">UNBLENDED! <b>+${p.total}</b><span>100 base + ${p.time} time + ${p.streak} streak</span></div>`;
    }
    if (game.screen === 'roundFailed') {
      return `<div class="banner-card lose">TIME UP — it was <b>${game.round.parts.join(' + ')}</b></div>`;
    }
    return '';
  }

  function refresh() {
    root.querySelector('#score').textContent = game.score;
    root.querySelector('#streak').textContent = game.streak;
    root.querySelector('#best').textContent = game.best;
    const screen = game.screen === 'title' ? 'title' : game.screen === 'over' ? 'over' : 'play';
    if (screen !== lastScreen) {
      stage.innerHTML = screen === 'title' ? titleScreen() : screen === 'over' ? endScreen() : playScreen();
      lastScreen = screen;
      bindStageButtons();
    }
    if (screen === 'play') {
      const pct = Math.max(0, (game.timeLeft / ROUND_SECONDS) * 100);
      const fill = stage.querySelector('.timer-fill');
      if (fill) {
        fill.style.width = `${pct}%`;
        fill.classList.toggle('low', game.timeLeft <= 10);
      }
      const text = stage.querySelector('.timer-text');
      if (text) text.textContent = `${Math.ceil(game.timeLeft)}s`;
      const words = stage.querySelector('.words');
      if (words) words.innerHTML = `${wordRow(0)}${wordRow(1)}`;
      const banner = stage.querySelector('#banner');
      if (banner) banner.innerHTML = roundBanner();
      const hint = stage.querySelector('#hintBtn');
      if (hint) {
        hint.disabled = game.hintsLeft === 0;
        hint.textContent = `💡 HINT (−20) · ${game.hintsLeft} left`;
      }
    }
  }

  function floater(text, kind) {
    const el = stage.querySelector('#floater');
    if (!el) return;
    el.textContent = text;
    el.className = `floater show ${kind}`;
    setTimeout(() => { el.className = 'floater'; }, 900);
  }

  function shake(part, slot) {
    const tile = stage.querySelector(`.tile[data-part="${part}"][data-slot="${slot}"]`);
    if (!tile) return;
    tile.classList.remove('shake');
    void tile.offsetWidth;
    tile.classList.add('shake');
  }

  function bindStageButtons() {
    const start = stage.querySelector('#startBtn');
    if (start) start.addEventListener('click', () => { sound.resume(); game.screen = 'playing'; refresh(); });
    const again = stage.querySelector('#againBtn');
    if (again) again.addEventListener('click', () => { sound.resume(); game.reset(new Date().getTime()); refresh(); });
    const hint = stage.querySelector('#hintBtn');
    if (hint) hint.addEventListener('click', () => handleAction(() => game.hint()));
    stage.querySelectorAll('.key').forEach((key) => {
      key.addEventListener('click', () => {
        const k = key.dataset.key;
        if (k === 'BACK') handleAction(() => { game.backspace(); return null; });
        else handleAction(() => game.typeLetter(k));
      });
    });
    stage.querySelectorAll('.word-row').forEach((row) => {
      row.addEventListener('click', () => { game.switchPart(Number(row.dataset.part)); refresh(); });
    });
  }

  /** Run a game action, play its sound, show its feedback, redraw. */
  function handleAction(fn) {
    if (game.screen !== 'playing') return;
    const result = fn();
    if (!result) { refresh(); return; }
    if (result.hint) { sound.hint(); refresh(); return; }
    if (result.won) { sound.win(); floater(`+${result.points.total}`, 'good'); refresh(); return; }
    if (result.ok) { sound.pop(); refresh(); return; }
    sound.buzz(); shake(result.part, result.slot); floater(`−${WRONG_LETTER_COST}`, 'bad'); refresh();
  }

  return { refresh, handleAction, floater };
}
