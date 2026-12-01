/* ==========================================================================
   LIGHTERS & LOTTERY — game engine
   Vanilla JS. No build step. Questionable decisions.
   ========================================================================== */
(function () {
  'use strict';

  const D = window.DATA;
  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');
  const SAVE_KEY = 'lighters-and-lottery:v1';

  /* ------------------------------------------------------------------ */
  /*  Utilities                                                          */
  /* ------------------------------------------------------------------ */
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rand(arr.length)];
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const esc = (value) =>
    String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const signed = (n) => (n >= 0 ? '+' : '\u2212') + Math.abs(n);

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function weighted(list) {
    const total = list.reduce((sum, item) => sum + (item.weight || 1), 0);
    let roll = Math.random() * total;
    for (let i = 0; i < list.length; i++) {
      roll -= list[i].weight || 1;
      if (roll <= 0) return Object.assign({}, list[i]);
    }
    return Object.assign({}, list[list.length - 1]);
  }

  function randomName() {
    return pick(D.NAMES.first) + ' ' + pick(D.NAMES.last);
  }

  function rollBirthStats() {
    const stats = {};
    D.STAT_ORDER.forEach((key) => {
      stats[key] = 1 + rand(3);
    });
    return stats;
  }

  let toastTimer = null;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
  }

  /* ------------------------------------------------------------------ */
  /*  Save file                                                          */
  /* ------------------------------------------------------------------ */
  const DEFAULT_SAVE = { best: 0, runs: 0, jackpots: 0, muted: false };

  function loadSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      return Object.assign({}, DEFAULT_SAVE, raw ? JSON.parse(raw) : {});
    } catch (err) {
      return Object.assign({}, DEFAULT_SAVE);
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (err) {
      /* the House does not accept cookies either */
    }
  }

  const save = loadSave();

  /* ------------------------------------------------------------------ */
  /*  Sound                                                              */
  /* ------------------------------------------------------------------ */
  const Sound = (function () {
    let ctx = null;

    function audio() {
      if (save.muted) return null;
      try {
        if (!ctx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return null;
          ctx = new Ctx();
        }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
      } catch (err) {
        return null;
      }
    }

    function tone(freq, dur, type, vol, delay, slideTo) {
      const c = audio();
      if (!c) return;
      const t0 = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.03, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    }

    return {
      click: () => tone(340, 0.045, 'square', 0.018),
      tick: (i) => tone(220 + (i % 6) * 55, 0.028, 'square', 0.012),
      roll: () => tone(170, 0.22, 'sawtooth', 0.022, 0, 80),
      win: () => [523, 659, 784].forEach((f, i) => tone(f, 0.13, 'triangle', 0.04, i * 0.075)),
      jackpot: () => {
        [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.2, 'triangle', 0.045, i * 0.09));
        tone(130, 0.6, 'sine', 0.035, 0.6, 65);
      },
      lose: () => {
        tone(220, 0.24, 'sawtooth', 0.03, 0, 110);
        tone(150, 0.3, 'square', 0.02, 0.09, 70);
      },
      bigLose: () => {
        tone(180, 0.4, 'sawtooth', 0.035, 0, 70);
        tone(110, 0.5, 'square', 0.025, 0.15, 45);
      },
      cash: () => {
        tone(880, 0.1, 'sine', 0.035);
        tone(1174, 0.18, 'sine', 0.035, 0.1);
      },
      lever: () => tone(95, 0.18, 'square', 0.025, 0, 50),
      scratch: () => tone(1200, 0.04, 'square', 0.01)
    };
  })();

  /* ------------------------------------------------------------------ */
  /*  State                                                              */
  /* ------------------------------------------------------------------ */
  function blankState(screen) {
    return {
      screen: screen || 'title',
      name: randomName(),
      baseStats: { luck: 0, nerve: 0, scam: 0, flame: 0 },
      birthStats: rollBirthStats(),
      born: false,
      lighterId: null,
      scratchOff: D.makeScratchOff(),
      originId: null,
      luckyNumber: 7,
      chips: 0,
      rerolls: 0,
      buffs: { boost: 0, double: false, insurance: false, shield: false },
      abilities: {},
      scenes: [],
      sceneIndex: 0,
      check: null,
      pit: null,
      slot: { reels: ['🍒', '🍋', '🔔'], message: '', spinning: false, win: false },
      boss: { round: 0, wins: 0, losses: 0 },
      ending: null,
      finalScore: 0,
      newBest: false,
      maxChips: 0,
      runStats: { checks: 0, wins: 0, nat20: 0, nat1: 0, biggestWager: 0, scratched: 0, pulls: 0 },
      prevScreen: null,
      tagline: pick(D.TAGLINES)
    };
  }

  let state = blankState('title');
  let lastScreen = null;

  function heroList() {
    return D.LIGHTERS.concat(state.scratchOff ? [state.scratchOff] : []);
  }

  function lighterObj() {
    return heroList().filter((l) => l.id === state.lighterId)[0] || null;
  }

  function originObj() {
    return D.ORIGINS.filter((o) => o.id === state.originId)[0] || null;
  }

  function currentAbility() {
    const lighter = lighterObj();
    return lighter ? lighter.ability : null;
  }

  function finalStats() {
    const base = state.baseStats || {};
    const lighter = lighterObj();
    const bonus = lighter ? lighter.bonus : {};
    const out = {};
    D.STAT_ORDER.forEach((key) => {
      out[key] = (base[key] || 0) + (bonus[key] || 0);
    });
    return out;
  }

  function currentScene() {
    return state.scenes[state.sceneIndex] || null;
  }

  function currentBossRound() {
    return D.BOSS.rounds[state.boss.round] || D.BOSS.rounds[D.BOSS.rounds.length - 1];
  }

  function changeChips(delta) {
    state.chips = Math.max(0, state.chips + delta);
    state.maxChips = Math.max(state.maxChips, state.chips);
    return state.chips;
  }

  function setupPit() {
    state.pit = {
      card: weighted(D.CARDS),
      scratched: false,
      result: '',
      bought: {},
      confirmCash: false,
      notice: ''
    };
    state.slot = {
      reels: ['🍒', '🍋', '🔔'],
      message: 'THE HOUSE IS LISTENING.',
      spinning: false,
      win: false
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Render                                                             */
  /* ------------------------------------------------------------------ */
  function render() {
    let view = '';
    switch (state.screen) {
      case 'title':
        view = viewTitle();
        break;
      case 'howto':
        view = viewHowto();
        break;
      case 'create1':
        view = viewCreate1();
        break;
      case 'create2':
        view = viewCreate2();
        break;
      case 'create3':
        view = viewCreate3();
        break;
      case 'scene':
        view = viewScene();
        break;
      case 'check':
        view = viewCheck();
        break;
      case 'pit':
        view = viewPit();
        break;
      case 'boss-intro':
        view = viewBossIntro();
        break;
      case 'boss':
        view = viewBoss();
        break;
      case 'end':
        view = viewEnd();
        break;
      default:
        view = viewTitle();
    }

    app.innerHTML = topbarHTML() + view;

    if (state.screen !== lastScreen) {
      lastScreen = state.screen;
      try {
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch (err) {
        window.scrollTo(0, 0);
      }
    }

    afterRender();
  }

  function afterRender() {
    updateWagerFill();
    const scratch = app.querySelector('[data-scratch]');
    if (scratch) initScratch(scratch);
    const die = app.querySelector('[data-die]');
    if (die && window.Die3D) {
      const stage = die.closest('.die-stage');
      if (stage) stage.classList.add('has-die3d');
      const c = state.check;
      if (c && c.result) window.Die3D.settle(die, c.result.roll);
      else window.Die3D.idle(die);
    }
  }

  function topbarHTML() {
    return '<header class="topbar">' +
      '<div class="brand"><b>LIGHTERS</b> <span>&amp;</span> <b>LOTTERY</b></div>' +
      '<div class="topbar__actions">' +
        '<button class="icon-btn" data-action="howto" title="How to play" aria-label="How to play">?</button>' +
        '<button class="icon-btn" data-action="mute" title="' + (save.muted ? 'Unmute' : 'Mute') + '" aria-label="' + (save.muted ? 'Unmute sound' : 'Mute sound') + '">' + (save.muted ? '🔇' : '🔊') + '</button>' +
      '</div>' +
    '</header>';
  }

  function hudHTML() {
    const buffs = [
      state.buffs.boost ? '<span class="hud__buff" title="+3 on your next roll">🍀 +3</span>' : '',
      state.buffs.double ? '<span class="hud__buff" title="Your next win pays double">👓 ×2</span>' : '',
      state.buffs.insurance ? '<span class="hud__buff" title="Your next lost check costs 0 chips">🧾 INSURED</span>' : '',
      state.buffs.shield ? '<span class="hud__buff" title="Your spare lighter covers the next loss">🛡️ SPARE</span>' : ''
    ].filter(Boolean).join('');

    const bossScreen = state.screen === 'boss' || state.screen === 'boss-intro';
    const progress = bossScreen
      ? 'YOU <b>' + state.boss.wins + '</b> · HOUSE <b>' + state.boss.losses + '</b>'
      : 'SCENE <b>' + Math.min(state.sceneIndex + 1, state.scenes.length) + '</b> / ' + state.scenes.length;

    return '<div class="hud">' +
      '<div class="hud__chips' + (state.chips <= 3 ? ' is-low' : '') + '">' +
        '<span>🪙</span><span class="hud__num" id="hud-chips">' + state.chips + '</span><small>CHIPS</small>' +
      '</div>' +
      '<span class="hud__stat">🎲 <b>' + state.rerolls + '</b> REROLL' + (state.rerolls === 1 ? '' : 'S') + '</span>' +
      '<span class="hud__stat">' + progress + '</span>' +
      (buffs ? '<span class="hud__spacer"></span>' + buffs : '') +
    '</div>';
  }

  function statBadge(key, suffix) {
    const s = D.STATS[key];
    return '<span class="stat-badge stat--' + key + '">' + s.emoji + ' ' + s.name + (suffix || '') + '</span>';
  }

  function statSummaryHTML() {
    const stats = finalStats();
    return '<div class="stat-summary">' + D.STAT_ORDER.map((key) => {
      const base = state.baseStats[key] || 0;
      const total = stats[key];
      const detail = total > base ? base + '+' + (total - base) : String(total);
      return statBadge(key, ' ' + detail);
    }).join('') + '</div>';
  }

  function openHowto() {
    if (state.screen !== 'howto') {
      state.prevScreen = state.screen;
      state.screen = 'howto';
      Sound.click();
      render();
    }
  }

  function closeHowto() {
    state.screen = state.prevScreen || 'title';
    state.prevScreen = null;
    Sound.click();
    render();
  }

  function beginCreation() {
    state = blankState('create1');
    state.scratchOff = D.makeScratchOff();
    state.birthStats = rollBirthStats();
    state.name = randomName();
    state.tagline = pick(D.TAGLINES);
    Sound.click();
    render();
  }

  /* ------------------------------------------------------------------ */
  /*  Title                                                              */
  /* ------------------------------------------------------------------ */
  function viewTitle() {
    const marqueeItem = '<span><b>LIGHTERS &amp; LOTTERY</b> · NO REFUNDS · ' + esc(state.tagline) +
      ' · WIN BIG MAYBE · <b>THE HOUSE ALWAYS WINS</b> · ONE (1) FLICK LEFT · </span>';
    const best = save.best > 0 ? '<b>' + fmt(save.best) + '</b> chips' : '<b>nothing yet</b>';
    const ledger = save.runs > 0
      ? save.runs + ' run' + (save.runs === 1 ? '' : 's') + ' on the ledger'
      : 'the ledger is blank';

    return '<section class="screen">' +
      '<div class="marquee"><div class="marquee__track">' + marqueeItem + marqueeItem + '</div></div>' +
      '<div class="hero">' +
        '<div class="hero__copy">' +
          '<p class="eyebrow">A TABLETOP GAME OF BAD ODDS &amp; WORSE DECISIONS</p>' +
          '<h1 class="logo"><span>LIGHTERS</span><span class="logo__amp">&amp;</span><span class="logo__lottery">LOTTERY</span></h1>' +
          '<p class="tagline"><b>' + esc(state.tagline) + '</b> Your chips are your health bar. Your lighter has one flick left. The House has all night.</p>' +
          '<div class="title-actions">' +
            '<button class="btn btn--gold btn--xl" data-action="start">INSERT COIN <span aria-hidden="true">→</span></button>' +
            '<button class="btn btn--ghost" data-action="howto">HOW TO PLAY</button>' +
          '</div>' +
          '<p class="best-line">BEST JACKPOT: ' + best + ' · ' + ledger + '</p>' +
        '</div>' +
        '<div class="hero__art">' +
          '<div class="panel slot-tease">' +
            '<span class="sticker sticker--gold">1 FLICK LEFT</span>' +
            '<div class="reels reels--static" aria-hidden="true"><div class="reel">🍒</div><div class="reel">🔥</div><div class="reel">🍀</div></div>' +
            '<p class="slot-tease__label">THE HOUSE IS WAITING</p>' +
            '<p class="slot-tease__sub">It says you look like a winner.<br>It says that to everyone.</p>' +
          '</div>' +
          '<div class="sticker sticker--pink" style="position:absolute;left:-12px;bottom:-14px">NO REFUNDS</div>' +
        '</div>' +
      '</div>' +
      '<div class="title-features">' +
        '<div class="feature"><span class="feature__n">01</span><h3>SCRATCH YOUR FATE</h3><p>Four stats, revealed under foil. You do not choose them. You negotiate with them.</p></div>' +
        '<div class="feature"><span class="feature__n">02</span><h3>WAGER YOUR BANKROLL</h3><p>Your chips are also your health bar. Win and double them. Lose and the House takes a piece.</p></div>' +
        '<div class="feature"><span class="feature__n">03</span><h3>BEAT THE HOUSE</h3><p>Seven scenes, one cathedral-sized slot machine, and a jackpot that has been waiting for someone exactly like you.</p></div>' +
      '</div>' +
      '<p class="disclaimer">No real money. No real lighters. Please do not gamble your actual rent. If you are in a real casino, put the phone down.</p>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ */
  /*  How to play                                                        */
  /* ------------------------------------------------------------------ */
  function viewHowto() {
    return '<section class="screen">' +
      '<div class="row row--between" style="margin-bottom:1.2rem">' +
        '<p class="eyebrow" style="margin:0">THE RULES, SUCH AS THEY ARE</p>' +
        '<button class="btn btn--ghost btn--sm" data-action="close-howto">← BACK</button>' +
      '</div>' +
      '<h1 class="scene-title" style="margin-bottom:0.8rem">HOW TO LOSE GRACEFULLY</h1>' +
      '<p class="scene-blurb">Lighters &amp; Lottery is a solo tabletop-style game about disposable heroes and extremely permanent debts. You need one d20, one greedy heart, and a willingness to bet your own bankroll on a vending machine.</p>' +
      '<div class="panel">' +
        '<div class="howto-grid">' +
          D.HOWTO.map((step) => '<div class="howto-step"><span class="howto-step__n">' + step.n + '</span><h3>' + step.title + '</h3><p>' + step.text + '</p></div>').join('') +
        '</div>' +
        '<div class="rules-strip">' +
          '<div class="rule-chip"><b>THE ROLL</b>d20 + stat vs the House Number. Meet it or beat it.</div>' +
          '<div class="rule-chip"><b>NATURAL 20</b>Double payout. The House pretends not to mind.</div>' +
          '<div class="rule-chip"><b>NATURAL 1</b>Lose the wager plus one extra chip. The House minds a normal amount.</div>' +
          '<div class="rule-chip"><b>LUCKY NUMBER</b>Roll your picked number and get paid, win or lose.</div>' +
          '<div class="rule-chip"><b>BROKE</b>Zero chips means zero you. The House keeps the lighter.</div>' +
          '<div class="rule-chip"><b>CASH OUT</b>Bank your chips and walk away. Cowardly. Sensible. Suspicious.</div>' +
        '</div>' +
        '<div class="fine-print">' + D.FINE_PRINT.map((line) => '<p>' + line + '</p>').join('') + '</div>' +
      '</div>' +
      '<div class="btn-row mt-3"><button class="btn btn--gold" data-action="close-howto">BACK TO THE BAD DECISIONS</button></div>' +
    '</section>';
  }

  function stepDots(active) {
    return '<div class="step-dots" aria-hidden="true">' + [1, 2, 3].map((n) =>
      '<span class="step-dot' + (n <= active ? ' is-on' : '') + '"></span>').join('') + '</div>';
  }

  /* ------------------------------------------------------------------ */
  /*  Creation — step 1: name + birth card                               */
  /* ------------------------------------------------------------------ */
  function viewCreate1() {
    const revealed = state.born;
    const rows = D.STAT_ORDER.map((key) => {
      const s = D.STATS[key];
      return '<div class="scratch__stat stat--' + key + '"><span>' + s.emoji + ' ' + s.name + '</span><b>' + state.birthStats[key] + '</b></div>';
    }).join('');

    return '<section class="screen">' +
      '<div class="create-head">' +
        '<p class="eyebrow">CHARACTER CREATION · STEP 1 OF 3</p>' +
        '<h2>WHO IS DOING THIS TO THEMSELVES?</h2>' +
        '<p class="muted">Your name goes on the ledger. Your stats come from the card. The card is non-refundable. So are you.</p>' +
        stepDots(1) +
      '</div>' +
      '<div class="create-grid">' +
        '<div class="panel">' +
          '<label class="field" for="name-input">' +
            '<span class="field__label">NAME ON THE LEDGER</span>' +
            '<span class="input-row">' +
              '<input class="input" id="name-input" maxlength="26" autocomplete="off" spellcheck="false" value="' + esc(state.name) + '">' +
              '<button class="btn btn--ghost btn--sm" data-action="random-name" title="Roll a name" aria-label="Roll a random name">🎲</button>' +
            '</span>' +
          '</label>' +
          '<p class="small muted">The House will use this name. So will the raccoon. There is no privacy policy, only a loyalty program.</p>' +
          '<div class="run-summary">' +
            '<span><b>' + D.START_CHIPS + ' chips</b> to start, and every chip is a hit point.</span>' +
            '<span><b>' + D.SCENES_PER_RUN + ' scenes</b> of increasingly bad ideas.</span>' +
            '<span><b>One House.</b> Best of three. No credit.</span>' +
          '</div>' +
        '</div>' +
        '<div class="panel">' +
          '<p class="eyebrow eyebrow--gold">THE BIRTH CARD</p>' +
          '<div class="scratch-block">' +
            '<div class="scratch' + (revealed ? ' is-done' : '') + '" data-scratch data-tone="silver">' +
              '<div class="scratch__inner">' +
                '<span class="scratch__kicker">' + (revealed ? 'REVEALED · NO TAKEBACKS' : 'FATE, UNDER FOIL') + '</span>' +
                '<div class="scratch__statgrid">' + rows + '</div>' +
                '<p class="scratch__desc">Low is funny. High is useful. Both are legal.</p>' +
              '</div>' +
              (revealed ? '' : '<canvas class="scratch__canvas"></canvas>') +
            '</div>' +
            (revealed ? '' : '<button class="btn btn--ghost btn--sm" data-scratch-skip>REVEAL IT (COWARD)</button>') +
          '</div>' +
          '<p class="birth-note">Scratch the foil with your finger, mouse, or the coward button. The values underneath are your bones now.</p>' +
          '<button class="btn btn--gold btn--block mt-2" data-action="create-next"' + (revealed ? '' : ' disabled') + '>PICK YOUR HERO →</button>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ */
  /*  Creation — step 2: lighter                                         */
  /* ------------------------------------------------------------------ */
  function viewCreate2() {
    const cards = heroList().map((lighter) => {
      const selected = state.lighterId === lighter.id;
      const bonuses = D.STAT_ORDER.filter((key) => lighter.bonus[key]).map((key) =>
        statBadge(key, ' +' + lighter.bonus[key])).join('');
      const kind = lighter.scratchoff
        ? '<b class="pick-card__kicker">' + lighter.kind + '</b> · TOP PRIZE ' + lighter.prize + '<br>'
        : '';
      return '<button class="pick-card' + (selected ? ' is-selected' : '') + '" data-action="pick-lighter" data-id="' + lighter.id + '" aria-pressed="' + selected + '">' +
        '<span class="pick-card__top"><span class="pick-card__emoji" aria-hidden="true">' + lighter.emoji + '</span><span class="pick-card__name">' + lighter.name + '</span></span>' +
        '<span class="pick-card__tag">' + kind + lighter.tagline + '</span>' +
        '<span class="pick-card__desc">' + lighter.desc + '</span>' +
        '<span class="bonus-row">' + bonuses + '</span>' +
        '<span class="pick-card__ability"><b>' + lighter.ability.emoji + ' ' + lighter.ability.name + ' · ' + lighter.ability.charges + ' USE' + (lighter.ability.charges === 1 ? '' : 'S') + '</b>' + lighter.ability.desc + '</span>' +
      '</button>';
    }).join('');

    return '<section class="screen">' +
      '<div class="create-head">' +
        '<p class="eyebrow">CHARACTER CREATION · STEP 2 OF 3</p>' +
        '<h2>PICK YOUR HERO</h2>' +
        '<p class="muted">A torch lighter, a bottle of Corona, a New York Powerball ticket, or a New Jersey scratch-off printed fresh with random stats and a random power. The bonus is added to whatever the birth card gave you. The card does not apologize.</p>' +
        stepDots(2) +
      '</div>' +
      '<div class="pick-grid">' + cards + '</div>' +
      '<div class="row row--between reprint-row">' +
        '<span class="tiny muted">The NJ scratch-off is generated from scratch every run. New card, new prizefighter.</span>' +
        '<button class="btn btn--ghost btn--sm" data-action="reroll-scratch">↻ PRINT A DIFFERENT CARD</button>' +
      '</div>' +
      '<div class="run-summary"><span><b>YOUR BONES SO FAR:</b></span>' + statSummaryHTML() + '</div>' +
      '<div class="btn-row mt-3">' +
        '<button class="btn btn--ghost" data-action="create-back">← BACK</button>' +
        '<button class="btn btn--gold" data-action="create2-next"' + (state.lighterId ? '' : ' disabled') + '>CHOOSE YOUR ORIGIN →</button>' +
      '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ */
  /*  Creation — step 3: origin + lucky number                           */
  /* ------------------------------------------------------------------ */
  function viewCreate3() {
    const lighter = lighterObj();
    const origins = D.ORIGINS.map((origin) => {
      const selected = state.originId === origin.id;
      return '<button class="pick-card' + (selected ? ' is-selected' : '') + '" data-action="pick-origin" data-id="' + origin.id + '" aria-pressed="' + selected + '">' +
        '<span class="pick-card__top"><span class="pick-card__emoji" aria-hidden="true">' + origin.emoji + '</span><span class="pick-card__name">' + origin.name + '</span></span>' +
        '<span class="pick-card__desc">' + origin.desc + '</span>' +
        '<span class="pick-card__ability"><b>ORIGIN EFFECT</b>' + origin.effect + '</span>' +
      '</button>';
    }).join('');

    const numbers = Array.from({ length: 20 }, (_, i) => i + 1).map((n) =>
      '<button class="number-btn' + (state.luckyNumber === n ? ' is-selected' : '') + '" data-action="pick-number" data-n="' + n + '" aria-pressed="' + (state.luckyNumber === n) + '">' + n + '</button>').join('');

    const origin = originObj();
    return '<section class="screen">' +
      '<div class="create-head">' +
        '<p class="eyebrow">CHARACTER CREATION · STEP 3 OF 3</p>' +
        '<h2>PICK YOUR FATE</h2>' +
        '<p class="muted">Your Origin is what the lottery ticket says about you. Your lucky number is what you yell at the television.</p>' +
        stepDots(3) +
      '</div>' +
      '<div class="pick-grid">' + origins + '</div>' +
      '<div class="panel mt-3">' +
        '<p class="eyebrow eyebrow--gold">PICK A LUCKY NUMBER</p>' +
        '<p class="muted small">Roll it on a d20 and the universe tips you +1 chip, win or lose. Powerball Prophets get +3 and a sense of superiority.</p>' +
        '<div class="number-grid">' + numbers + '</div>' +
      '</div>' +
      '<div class="run-summary mt-2">' +
        '<span><b>' + esc(state.name || 'UNNAMED') + '</b> · ' + (lighter ? lighter.emoji + ' ' + lighter.name : 'NO HERO') + ' · ' + (origin ? origin.emoji + ' ' + origin.name : 'NO ORIGIN') + '</span>' +
        '<span><b>LUCKY NUMBER:</b> ' + state.luckyNumber + '</span>' +
        statSummaryHTML() +
      '</div>' +
      '<div class="btn-row mt-3">' +
        '<button class="btn btn--ghost" data-action="create-back">← BACK</button>' +
        '<button class="btn btn--gold btn--xl" data-action="begin-run"' + (state.originId ? '' : ' disabled') + '>BREAK THE SEAL →</button>' +
      '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ */
  /*  Scenes                                                             */
  /* ------------------------------------------------------------------ */
  function effectiveDC(option) {
    if (state.check && state.check.context === 'boss') return option.dc;
    return option.dc + Math.floor(state.sceneIndex / 2);
  }

  function viewScene() {
    const scene = currentScene();
    if (!scene) {
      state.screen = 'boss-intro';
      return viewBossIntro();
    }
    const shift = Math.floor(state.sceneIndex / 2);
    const options = scene.options.map((option, index) => {
      const dc = option.dc + shift;
      return '<button class="option" data-action="choose-option" data-index="' + index + '">' +
        '<span class="option__label">' + option.label + '</span>' +
        '<span class="option__meta">' +
          statBadge(option.stat) +
          '<span class="dc">HOUSE ' + dc + '</span>' +
          '<span class="option__arrow" aria-hidden="true">ROLL →</span>' +
        '</span>' +
      '</button>';
    }).join('');

    return '<section class="screen">' +
      hudHTML() +
      '<div class="scene-head">' +
        '<div class="scene-emoji" aria-hidden="true">' + scene.emoji + '</div>' +
        '<div>' +
          '<p class="eyebrow">SCENE ' + (state.sceneIndex + 1) + ' OF ' + state.scenes.length + ' · THE STRIP OF THE DAMNED</p>' +
          '<h2 class="scene-title">' + scene.title + '</h2>' +
        '</div>' +
      '</div>' +
      '<p class="scene-blurb">' + scene.blurb + '</p>' +
      '<div class="options">' + options + '</div>' +
      '<p class="tiny muted mt-2">Pick a bad idea. Wager chips on it. Your bankroll is your health bar — at zero chips the House takes your lighter and your shoes.</p>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ */
  /*  Check                                                              */
  /* ------------------------------------------------------------------ */
  function viewCheck() {
    const c = state.check;
    if (!c) {
      state.screen = 'scene';
      return viewScene();
    }
    const option = c.option;
    const dc = effectiveDC(option);
    const stats = finalStats();
    const statVal = stats[option.stat];
    const stat = D.STATS[option.stat];
    const boss = c.context === 'boss';
    const round = boss ? currentBossRound() : null;
    const roll = c.result ? c.result.roll : '?';
    let dieClass = '';
    if (c.result) {
      dieClass = c.result.nat20 ? ' die--nat' : c.result.success ? ' die--win' : ' die--lose';
    } else if (c.rolling) {
      dieClass = ' is-rolling';
    }

    const bonus = c.result ? c.result.bonus : 0;
    const math = 'd20 + ' + stat.name + ' <b>' + statVal + '</b>' +
      (bonus ? ' + bonus <b>' + bonus + '</b>' : '') +
      ' vs HOUSE <b>' + dc + '</b>';

    const right = c.result
      ? checkResultHTML(c)
      : c.rolling
        ? '<div class="center" style="padding:1.6rem 0"><p class="eyebrow" style="color:var(--cyan)">THE BONES ARE IN THE AIR</p><p class="muted small" style="margin:0">The House is pretending not to watch.</p></div>'
        : wagerPanelHTML(c);

    return '<section class="screen">' +
      hudHTML() +
      '<div class="check-head">' +
        '<p class="eyebrow">' + (boss ? 'THE HOUSE · ' + round.name : 'SCENE ' + (state.sceneIndex + 1) + ' · THE ROLL') + '</p>' +
        '<h2>' + option.label + '</h2>' +
        '<p>' + (boss ? round.text : currentScene().title) + '</p>' +
      '</div>' +
      '<div class="check-grid">' +
        '<div class="panel die-panel">' +
          '<div class="die-stage' + dieClass + (c.rolling ? ' is-rolling' : '') + '" id="die-stage" title="A cursed dodecahedron with twenty outcomes. Do not ask.">' +
            '<canvas class="die3d" id="die" data-die aria-hidden="true"></canvas>' +
            '<span class="die-fallback" id="die-fallback" aria-hidden="true">' + roll + '</span>' +
            '<span class="sr-only" id="die-value">' + (c.result ? 'Die result: ' + c.result.roll : 'Die not rolled') + '</span>' +
          '</div>' +
          '<div class="roll-math">' + math + '</div>' +
        '</div>' +
        '<div class="panel">' + right + '</div>' +
      '</div>' +
      (!c.result && !c.rolling ? abilitiesHTML(c) + '<div class="check-actions">' +
        '<button class="btn btn--gold btn--xl" data-action="roll">ROLL THE BONES</button>' +
        '<button class="btn btn--ghost" data-action="cancel-check">← BACK</button>' +
      '</div>' : '') +
      (!c.result && !c.rolling ? '<p class="tiny muted mt-2">Rolling is final. Rerolls are available after a bust, if you have tokens. The House does not offer do-overs; it offers products.</p>' : '') +
    '</section>';
  }

  function wagerPanelHTML(c) {
    const max = Math.max(1, state.chips);
    const quick = [1, 2, 3, 5].filter((n) => n <= max).map((n) =>
      '<button class="chip-btn' + (c.wager === n ? ' is-active' : '') + '" data-action="set-wager" data-w="' + n + '">' + n + '</button>').join('');
    const buffs = [];
    if (state.buffs.boost) buffs.push('🍀 Lucky Streak: +3 on this roll');
    if (state.buffs.double) buffs.push('👓 Double Vision: a win here pays double');
    if (state.buffs.insurance) buffs.push('🧾 House Error: a loss here costs 0');
    if (state.buffs.shield) buffs.push('🛡️ Spare Lighter: a loss here costs 0');

    return '<div class="wager-head">' +
        '<span class="wager-head__label">YOUR WAGER</span>' +
        '<span class="wager-amount" id="wager-amount">' + c.wager + '</span>' +
      '</div>' +
      '<input class="wager-range" id="wager-range" data-wager type="range" min="1" max="' + max + '" value="' + c.wager + '" aria-label="Wager amount">' +
      '<div class="wager-math">' +
        '<span>WIN <b id="wager-win">+' + c.wager + '</b></span>' +
        '<span>LOSE <i id="wager-lose">−' + c.wager + '</i></span>' +
        '<span>BANKROLL <span>' + state.chips + '</span></span>' +
      '</div>' +
      '<div class="chips-row">' + quick +
        '<button class="chip-btn chip-btn--all' + (c.wager === state.chips ? ' is-active' : '') + '" data-action="set-wager" data-w="' + state.chips + '">ALL IN · ' + state.chips + '</button>' +
      '</div>' +
      (buffs.length ? '<div class="roll-note"><b>AUTO:</b> ' + buffs.join(' · ') + '</div>' : '') +
      '<div class="roll-note">Your lucky number is <b>' + state.luckyNumber + '</b>. Rolling it pays out even if you bust.<br>Natural 20 doubles the payout. Natural 1 costs an extra chip.</div>';
  }

  function abilitiesHTML(c) {
    const ability = currentAbility();
    if (!ability) return '';
    const left = state.abilities[ability.id] || 0;
    const active = c.preAbility === ability.id;
    const shieldBlocked = ability.effect === 'shield' && state.buffs.shield;
    return '<div class="abilities">' +
      '<button class="ability' + (active ? ' is-active' : '') + '" data-action="toggle-ability"' +
        (left <= 0 || shieldBlocked ? ' disabled' : '') + '>' +
        '<span class="ability__emoji" aria-hidden="true">' + ability.emoji + '</span>' +
        '<span class="ability__body">' +
          '<span class="ability__name">' + ability.name + ' · ' + left + ' LEFT</span>' +
          '<span class="ability__desc">' + ability.desc + '</span>' +
        '</span>' +
      '</button>' +
      '<div class="ability" style="cursor:default">' +
        '<span class="ability__emoji" aria-hidden="true">' + (active ? '✅' : '🎲') + '</span>' +
        '<span class="ability__body">' +
          '<span class="ability__name">' + (active ? 'POWER QUEUED' : 'YOUR LIGHTER POWER') + '</span>' +
          '<span class="ability__desc">' + (active ? 'It will fire when you roll. No takebacks.' : 'Optional. Click to arm it before the roll. One per check.') + '</span>' +
        '</span>' +
      '</div>' +
    '</div>';
  }

  function checkResultHTML(c) {
    const r = c.result;
    const option = c.option;
    const jackpot = r.nat20;
    const cls = r.success ? (jackpot ? 'result--jackpot' : 'result--win') : 'result--lose';
    let flag = 'BUST';
    if (r.nat20) flag = 'NATURAL 20 · JACKPOT PAYOUT';
    else if (r.nat1) flag = 'NATURAL 1 · EXTRA BURN';
    else if (r.force) flag = 'RAGE FLICK · FORCED SUCCESS';
    else if (r.success) flag = 'SUCCESS';
    const flavor = r.success ? option.win : option.lose;
    const parts = r.parts.map((p) =>
      '<li class="' + (p.neg ? 'is-neg' : 'is-pos') + '"><span>' + p.label + '</span><b>' + p.val + '</b></li>').join('');
    const netClass = r.delta > 0 ? 'is-pos' : r.delta < 0 ? 'is-neg' : '';
    const wouldBroke = state.chips + r.delta <= 0;

    const rerollButton = (!r.success && !c.rerolled && state.rerolls > 0)
      ? '<button class="btn btn--cyan" data-action="reroll">🎲 REROLL · ' + state.rerolls + ' LEFT</button>'
      : '';
    const continueLabel = c.context === 'boss'
      ? (r.success ? 'TAKE THE HAND →' : 'TAKE THE L →')
      : (r.success ? 'COLLECT & CONTINUE →' : 'LIMP ONWARD →');

    return '<div class="result ' + cls + '" aria-live="polite">' +
      '<span class="result__flag">' + flag + '</span>' +
      '<h3 class="result__title">' + (r.success ? (jackpot ? 'THE MACHINE LIKES YOU' : 'YOU BEAT THE HOUSE') : (r.nat1 ? 'THE MACHINE LAUGHS' : 'THE HOUSE COLLECTS')) + '</h3>' +
      '<p class="result__total">D20 <b>' + r.roll + '</b> + ' + D.STATS[option.stat].name + ' <b>' + r.statVal + '</b>' +
        (r.bonus ? ' + bonus <b>' + r.bonus + '</b>' : '') +
        ' = <b>' + r.total + '</b> vs HOUSE <b>' + r.dc + '</b>' + (r.force ? ' · <b>FORCED</b>' : '') + '</p>' +
      '<p class="result__flavor">' + flavor + '</p>' +
      (!r.success && r.force ? '' : '') +
      (r.lucky ? '<p class="tiny" style="color:var(--gold)">🍀 Lucky number ' + r.roll + '! The universe tips you anyway.</p>' : '') +
      '<ul class="payout">' + parts +
        '<li class="' + netClass + '"><span><b>NET</b></span><b>' + signed(r.delta) + ' CHIPS</b></li>' +
      '</ul>' +
      (wouldBroke ? '<p class="tiny" style="color:var(--red);margin-top:0.6rem">⚠ This leaves you with zero chips. The House is already warming up the pen.</p>' : '') +
      '<div class="result__actions">' + rerollButton +
        '<button class="btn btn--gold" data-action="check-continue">' + continueLabel + '</button>' +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------ */
  /*  The House                                                          */
  /* ------------------------------------------------------------------ */
  function viewBossIntro() {
    return '<section class="screen">' +
      hudHTML() +
      '<div class="boss-card">' +
        '<div class="boss-card__emoji" aria-hidden="true">🎰</div>' +
        '<p class="eyebrow eyebrow--gold">THE FINAL TABLE</p>' +
        '<h2>THE HOUSE</h2>' +
        '<p class="boss-card__blurb">' + D.BOSS.blurb + '</p>' +
        '<div class="boss-score">' +
          '<div class="boss-score__side boss-score__side--you"><span>YOU</span><b>' + state.boss.wins + '</b></div>' +
          '<div class="boss-score__side boss-score__side--house"><span>THE HOUSE</span><b>' + state.boss.losses + '</b></div>' +
        '</div>' +
        '<span class="boss-rule">' + D.BOSS.rules + '</span>' +
        '<div><button class="btn btn--gold btn--xl" data-action="boss-sit">SIT DOWN AT THE TABLE</button></div>' +
        '<p class="tiny muted" style="margin:1rem 0 0">Your bankroll: <b>' + state.chips + ' chips</b>. The House has been counting.</p>' +
      '</div>' +
    '</section>';
  }

  function viewBoss() {
    const round = currentBossRound();
    const options = round.options.map((option, index) =>
      '<button class="option" data-action="choose-option" data-index="' + index + '">' +
        '<span class="option__label">' + option.label + '</span>' +
        '<span class="option__meta">' +
          statBadge(option.stat) +
          '<span class="dc">HOUSE ' + option.dc + '</span>' +
          '<span class="option__arrow" aria-hidden="true">ROLL →</span>' +
        '</span>' +
      '</button>').join('');

    return '<section class="screen">' +
      hudHTML() +
      '<div class="scene-head">' +
        '<div class="scene-emoji" aria-hidden="true">' + D.BOSS.emoji + '</div>' +
        '<div>' +
          '<p class="eyebrow eyebrow--gold">BEST OF THREE · ' + round.name + '</p>' +
          '<h2 class="scene-title">THE HOUSE</h2>' +
        '</div>' +
      '</div>' +
      '<p class="scene-blurb">' + round.text + '</p>' +
      '<div class="options">' + options + '</div>' +
      '<p class="tiny muted mt-2">First to two hands takes it. You can bet your entire bankroll here. The House encourages this.</p>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ */
  /*  Pit stop                                                           */
  /* ------------------------------------------------------------------ */
  function viewPit() {
    if (!state.pit) setupPit();
    const pit = state.pit;
    if (!pit.scratched) {
      const card = pit.card;
      return '<section class="screen">' +
        hudHTML() +
        '<div class="row row--between" style="margin-bottom:0.9rem">' +
          '<p class="eyebrow" style="margin:0">PIT STOP · THE GAS &amp; GIFT</p>' +
          '<span class="sticker sticker--cyan">HOUSE POLICY</span>' +
        '</div>' +
        '<h2 class="scene-title">SCRATCH YOUR COMP</h2>' +
        '<p class="scene-blurb">Every pit stop comes with one free card. The House insists you scratch it before you spend a chip. The House is watching. The House is also the card.</p>' +
        '<div class="grid grid--2">' +
          '<div class="panel">' +
            '<div class="scratch-block">' +
              '<div class="scratch" data-scratch data-tone="gold">' +
                '<div class="scratch__inner">' +
                  '<span class="scratch__kicker">TONIGHT\'S COMP</span>' +
                  '<div class="scratch__big" aria-hidden="true">' + card.emoji + '</div>' +
                  '<p class="scratch__title">' + card.name + '</p>' +
                  '<p class="scratch__desc">' + card.desc + '</p>' +
                '</div>' +
                '<canvas class="scratch__canvas"></canvas>' +
              '</div>' +
              '<button class="btn btn--ghost btn--sm" data-scratch-skip>REVEAL IT (COWARD)</button>' +
            '</div>' +
          '</div>' +
          '<div class="panel">' +
            '<p class="eyebrow eyebrow--gold">WHY IS THIS MANDATORY?</p>' +
            '<div class="run-summary">' +
              '<span><b>One free card</b> per pit stop. Foil is involved.</span>' +
              '<span><b>Scratch first.</b> The shop and the slot machine unlock after.</span>' +
              '<span><b>It is probably a prize.</b> It is definitely a test.</span>' +
            '</div>' +
            '<p class="tiny muted mt-2" style="margin-bottom:0">The House does not explain the policy. The House has a policy about explaining policies.</p>' +
          '</div>' +
        '</div>' +
      '</section>';
    }

    const card = pit.card;
    const reels = state.slot.reels.map((emoji, index) =>
      '<div class="reel' + (state.slot.spinning ? ' is-spin' : '') + (state.slot.win ? ' is-win' : '') + '" data-reel="' + index + '">' + emoji + '</div>').join('');

    const shop = D.SHOP.map((item) => {
      const bought = !!pit.bought[item.id];
      const affordable = state.chips >= item.price + 1;
      const label = bought ? 'SOLD OUT' : affordable ? 'BUY · ' + item.price + ' CHIPS' : 'NEED ' + (item.price + 1) + ' CHIPS';
      return '<div class="shop-item">' +
        '<div class="shop-item__top"><span class="shop-item__emoji" aria-hidden="true">' + item.emoji + '</span><span class="shop-item__name">' + item.name + '</span></div>' +
        '<p class="shop-item__desc">' + item.desc + '</p>' +
        '<button class="shop-item__buy" data-action="buy" data-id="' + item.id + '"' + (bought || !affordable || state.slot.spinning ? ' disabled' : '') + '>' + label + '</button>' +
      '</div>';
    }).join('');

    const pullDisabled = state.chips < 2 || state.slot.spinning;
    return '<section class="screen">' +
      hudHTML() +
      '<div class="row row--between" style="margin-bottom:0.9rem">' +
        '<div><p class="eyebrow" style="margin:0">PIT STOP · THE GAS &amp; GIFT</p><h2 class="scene-title" style="margin:0.2rem 0 0">ONE MORE BAD IDEA?</h2></div>' +
        '<span class="sticker sticker--gold">SCENE ' + (state.sceneIndex + 1) + ' AHEAD</span>' +
      '</div>' +
      '<p class="scene-blurb">The neon hums. A dog in a bow tie watches you from behind the counter. Somewhere, a slot machine clears its throat.</p>' +
      '<div class="pit-grid">' +
        '<div class="panel pit-card">' +
          '<p class="eyebrow eyebrow--gold" style="margin:0">TONIGHT\'S COMP</p>' +
          '<div class="scratch is-done">' +
            '<div class="scratch__inner">' +
              '<span class="scratch__kicker">REVEALED</span>' +
              '<div class="scratch__big" aria-hidden="true">' + card.emoji + '</div>' +
              '<p class="scratch__title">' + card.name + '</p>' +
              '<p class="scratch__desc">' + card.desc + '</p>' +
            '</div>' +
          '</div>' +
          '<p class="slot-msg" style="color:var(--green);margin:0">ADDED TO YOUR RUN: ' + (pit.result || card.desc) + '</p>' +
        '</div>' +
        '<div class="panel pit-card">' +
          '<div class="row row--between" style="margin-bottom:0"><p class="eyebrow eyebrow--gold" style="margin:0">THE SLOT MACHINE</p><span class="sticker sticker--pink">HOUSE EDGE</span></div>' +
          '<div class="reels">' + reels + '</div>' +
          '<button class="btn btn--gold btn--block" data-action="slot-pull"' + (pullDisabled ? ' disabled' : '') + '>' +
            (state.slot.spinning ? 'SPINNING…' : state.chips < 2 ? 'YOU NEED 2 CHIPS TO RISK 1' : 'PULL THE LEVER · 1 CHIP') +
          '</button>' +
          '<p class="slot-msg" id="slot-msg">' + (state.slot.spinning ? 'SPINNING…' : state.slot.message) + '</p>' +
          '<p class="slot-pay">PAIRS RETURN 1 · 🍒×3 = 4 · 🍋×3 = 6 · 🔔×3 = 10 · ⭐×3 = 20 · 🔥×3 = 40 · 🍀×3 = 100</p>' +
        '</div>' +
      '</div>' +
      '<div class="panel mt-2">' +
        '<div class="row row--between"><p class="eyebrow eyebrow--gold" style="margin:0">GARY\'S GAS &amp; GIFTS</p><span class="tiny muted">ONE OF EACH PER VISIT</span></div>' +
        (pit.notice ? '<p class="roll-note" style="margin-top:0.6rem">' + pit.notice + '</p>' : '') +
        '<div class="shop-grid">' + shop + '</div>' +
        '<p class="tiny muted mt-1" style="margin-bottom:0">The shop will not accept your last chip. It needs you alive to keep shopping. That is the closest thing to mercy in this building.</p>' +
      '</div>' +
      '<div class="pit-actions">' +
        '<button class="cashout' + (pit.confirmCash ? ' is-confirm' : '') + '" data-action="cashout">' +
          (pit.confirmCash ? 'REALLY? CLICK AGAIN — THE HOUSE WILL NOT ASK TWICE' : 'CASH OUT AND WALK AWAY') +
        '</button>' +
        '<button class="btn btn--gold btn--xl" data-action="next-scene"' + (state.slot.spinning ? ' disabled' : '') + '>BACK TO THE STRIP · SCENE ' + (state.sceneIndex + 1) + ' →</button>' +
      '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ */
  /*  End                                                                */
  /* ------------------------------------------------------------------ */
  function viewEnd() {
    const end = D.ENDINGS[state.ending] || D.ENDINGS.broke;
    const tier = D.TIERS.filter((t) => state.finalScore >= t.min)[0] || D.TIERS[D.TIERS.length - 1];
    const isWin = state.ending === 'jackpot';
    const stats = state.runStats;
    const winRate = stats.checks ? Math.round((stats.wins / stats.checks) * 100) : 0;
    const confetti = isWin ? '<div class="confetti" aria-hidden="true">' + Array.from({ length: 46 }, () => {
      const colors = ['#ff2e88', '#26e0ff', '#ffc83d', '#4bf08a', '#8a4dff'];
      const x = Math.round(Math.random() * 100);
      const d = (2.4 + Math.random() * 3.2).toFixed(2);
      const delay = (Math.random() * 3).toFixed(2);
      const drift = Math.round(Math.random() * 200 - 100);
      return '<span style="--x:' + x + 'vw;--c:' + pick(colors) + ';--d:' + d + 's;--delay:-' + delay + 's;--drift:' + drift + 'px"></span>';
    }).join('') + '</div>' : '';

    return '<section class="screen end-screen">' + confetti +
      '<p class="eyebrow ' + (isWin ? 'eyebrow--gold' : '') + '">' + end.kicker + '</p>' +
      (state.newBest ? '<span class="new-best">NEW PERSONAL BEST</span>' : '') +
      '<h1 class="end-title ' + (isWin ? 'end-title--gold' : 'end-title--red') + '">' + end.title + '</h1>' +
      '<div class="end-score">' +
        '<span class="end-score__label">' + end.scoreLabel + '</span>' +
        '<span class="end-score__num">' + fmt(state.finalScore) + '</span>' +
        '<span class="end-score__unit">CHIPS</span>' +
        (end.bonus ? '<span class="end-score__best">includes +' + end.bonus + ' Eternal Jackpot bonus</span>' : '') +
      '</div>' +
      '<p class="end-text">' + end.text + '</p>' +
      '<div class="end-tier"><b>' + tier.title + '</b><span>' + tier.sub + '</span></div>' +
      '<div class="end-actions">' +
        '<button class="btn btn--gold" data-action="play-again">RUN IT BACK</button>' +
        '<button class="btn btn--ghost" data-action="copy-share">COPY THE BRAG</button>' +
        '<button class="btn btn--ghost" data-action="to-title">TITLE SCREEN</button>' +
      '</div>' +
      '<div class="panel">' +
        '<p class="eyebrow">THE RECEIPT</p>' +
        '<div class="end-stats">' +
          '<div class="end-stat"><span>CHECKS ROLLED</span><b>' + stats.checks + '</b></div>' +
          '<div class="end-stat"><span>WIN RATE</span><b>' + winRate + '%</b></div>' +
          '<div class="end-stat"><span>NATURAL 20s</span><b>' + stats.nat20 + '</b></div>' +
          '<div class="end-stat"><span>NATURAL 1s</span><b>' + stats.nat1 + '</b></div>' +
          '<div class="end-stat"><span>BIGGEST WAGER</span><b>' + stats.biggestWager + '</b></div>' +
          '<div class="end-stat"><span>PEAK BANKROLL</span><b>' + state.maxChips + '</b></div>' +
          '<div class="end-stat"><span>SCENES SURVIVED</span><b>' + Math.min(state.sceneIndex, state.scenes.length) + '/' + state.scenes.length + '</b></div>' +
          '<div class="end-stat"><span>SLOT PULLS</span><b>' + stats.pulls + '</b></div>' +
        '</div>' +
        '<p class="tiny muted mt-2" style="margin-bottom:0">BEST JACKPOT: ' + fmt(save.best) + ' chips · ' + save.runs + ' run' + (save.runs === 1 ? '' : 's') + ' · ' + save.jackpots + ' jackpot' + (save.jackpots === 1 ? '' : 's') + '.</p>' +
      '</div>' +
      '<p class="disclaimer">This was a fictional casino. The chips were fictional. The raccoon is real.</p>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ */
  /*  Scratch-off canvas                                                 */
  /* ------------------------------------------------------------------ */
  function initScratch(scratch) {
    if (scratch.dataset.scratchDone === '1') return;
    const canvas = scratch.querySelector('.scratch__canvas');
    if (!canvas) return;
    const block = scratch.closest('.scratch-block');
    const skip = block ? block.querySelector('[data-scratch-skip]') : null;
    const tone = scratch.dataset.tone === 'gold' ? 'gold' : 'silver';
    let finished = false;
    let drawing = false;
    let last = null;
    let moves = 0;
    let ctx = null;
    let cssW = 0;
    let cssH = 0;

    function finish() {
      if (finished) return;
      finished = true;
      scratch.classList.add('is-done');
      scratch.dataset.scratchDone = '1';
      canvas.style.pointerEvents = 'none';
      if (skip) skip.remove();
      Sound.scratch();
      window.setTimeout(() => onScratchRevealed(), 260);
    }

    function paint() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = scratch.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const grad = ctx.createLinearGradient(0, 0, cssW, cssH);
      if (tone === 'gold') {
        grad.addColorStop(0, '#ffe9a8');
        grad.addColorStop(0.35, '#d8a72f');
        grad.addColorStop(0.55, '#fff0b5');
        grad.addColorStop(1, '#9a6b08');
      } else {
        grad.addColorStop(0, '#e6e6ef');
        grad.addColorStop(0.4, '#b8b8c9');
        grad.addColorStop(0.6, '#f2f2fa');
        grad.addColorStop(1, '#8e8ea6');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cssW, cssH);

      for (let i = 0; i < 100; i++) {
        ctx.globalAlpha = Math.random() * 0.3;
        ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#2b1a3d';
        ctx.fillRect(Math.random() * cssW, Math.random() * cssH, 2, 2);
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(cssW / 2, cssH / 2);
      ctx.rotate(-0.1);
      ctx.textAlign = 'center';
      ctx.fillStyle = tone === 'gold' ? 'rgba(60, 36, 0, 0.55)' : 'rgba(30, 16, 44, 0.55)';
      ctx.font = '700 ' + Math.max(18, Math.min(30, cssW * 0.08)) + 'px "Bungee", Impact, sans-serif';
      ctx.fillText('SCRATCH HERE', 0, -4);
      ctx.font = '600 12px "Space Grotesk", Arial, sans-serif';
      ctx.letterSpacing = '2px';
      ctx.fillText('WIN BIG MAYBE · NO REFUNDS', 0, 22);
      ctx.restore();

      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 46;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }

    function point(event) {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    function dab(pos) {
      if (!ctx) return;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    function line(from, to) {
      if (!ctx) return;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      dab(to);
    }

    function measure() {
      if (!ctx || finished) return;
      try {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const step = Math.max(12, Math.round(canvas.width / 60));
        let total = 0;
        let clear = 0;
        for (let y = 0; y < canvas.height; y += step) {
          for (let x = 0; x < canvas.width; x += step) {
            total++;
            if (data[(y * canvas.width + x) * 4 + 3] < 50) clear++;
          }
        }
        if (total && clear / total > 0.52) finish();
      } catch (err) {
        finish();
      }
    }

    canvas.addEventListener('pointerdown', (event) => {
      if (finished) return;
      event.preventDefault();
      drawing = true;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (err) {
        /* the House does not acknowledge errors */
      }
      last = point(event);
      dab(last);
    });

    canvas.addEventListener('pointermove', (event) => {
      if (!drawing || finished) return;
      event.preventDefault();
      const pos = point(event);
      if (last) line(last, pos);
      else dab(pos);
      last = pos;
      moves++;
      if (moves % 7 === 0) measure();
    });

    function stop() {
      if (!drawing) return;
      drawing = false;
      last = null;
      measure();
    }

    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('pointerleave', stop);

    if (skip) {
      skip.addEventListener('click', (event) => {
        event.preventDefault();
        finish();
      });
    }

    window.requestAnimationFrame(paint);
  }

  /* ------------------------------------------------------------------ */
  /*  Scratch resolution                                                 */
  /* ------------------------------------------------------------------ */
  function onScratchRevealed() {
    if (state.screen === 'create1') {
      if (state.born) return;
      state.baseStats = Object.assign({}, state.birthStats);
      state.born = true;
      Sound.win();
      render();
      return;
    }
    if (state.screen === 'pit' && state.pit && !state.pit.scratched) {
      const card = state.pit.card;
      state.pit.scratched = true;
      state.pit.result = applyCard(card);
      Sound.win();
      render();
      toast(card.emoji + ' ' + card.name + ' — ' + state.pit.result);
    }
  }

  function applyCard(card) {
    state.runStats.scratched++;
    switch (card.type) {
      case 'chips':
        changeChips(card.amount);
        return '+' + card.amount + ' chips. The foil was load-bearing.';
      case 'reroll':
        state.rerolls++;
        return '+1 reroll token. It smells like a coin.';
      case 'boost':
        state.buffs.boost = 1;
        return '+3 on your next roll. Do not inhale the luck.';
      case 'insurance':
        state.buffs.insurance = true;
        return 'Your next lost check costs 0 chips. Terms: none.';
      case 'double':
        state.buffs.double = true;
        return 'Your next win pays double. The House looks away.';
      case 'cursed':
        state.chips = Math.max(1, state.chips - 2);
        state.rerolls++;
        return '−2 chips (not below 1, it is not allowed to kill you) and +1 reroll.';
      default:
        return 'Nothing. Even the card is disappointed.';
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Run setup                                                          */
  /* ------------------------------------------------------------------ */
  function beginRun() {
    const lighter = lighterObj();
    if (!lighter || !state.originId) return;
    if (!state.name || !state.name.trim()) state.name = randomName();
    state.name = state.name.trim().slice(0, 26);
    state.chips = D.START_CHIPS;
    state.maxChips = D.START_CHIPS;
    state.rerolls = 0;
    state.buffs = { boost: 0, double: false, insurance: false, shield: false };
    state.abilities = {};
    state.abilities[lighter.ability.id] = lighter.ability.charges;
    if (state.originId === 'saint') state.rerolls += 1;
    if (state.originId === 'banshee') state.buffs.double = true;
    state.scenes = shuffle(D.SCENES).slice(0, D.SCENES_PER_RUN);
    state.sceneIndex = 0;
    state.boss = { round: 0, wins: 0, losses: 0 };
    state.runStats = { checks: 0, wins: 0, nat20: 0, nat1: 0, biggestWager: 0, scratched: 0, pulls: 0 };
    state.check = null;
    state.pit = null;
    state.screen = 'scene';
    Sound.cash();
    render();
  }

  /* ------------------------------------------------------------------ */
  /*  Checks                                                             */
  /* ------------------------------------------------------------------ */
  function startCheck(index) {
    const boss = state.screen === 'boss';
    const option = boss ? currentBossRound().options[index] : currentScene().options[index];
    if (!option) return;
    const maxBet = Math.max(1, state.chips);
    state.check = {
      context: boss ? 'boss' : 'scene',
      option: option,
      wager: Math.min(boss ? 3 : 2, maxBet),
      preAbility: null,
      applied: null,
      roll: null,
      result: null,
      rerolled: false,
      rolling: false
    };
    state.screen = 'check';
    Sound.click();
    render();
  }

  function cancelCheck() {
    const c = state.check;
    if (!c || c.rolling || c.result) return;
    const context = c.context;
    state.check = null;
    state.screen = context === 'boss' ? 'boss' : 'scene';
    Sound.click();
    render();
  }

  function toggleAbility() {
    const c = state.check;
    if (!c || c.result || c.rolling) return;
    const ability = currentAbility();
    if (!ability) return;
    if ((state.abilities[ability.id] || 0) <= 0) return;
    if (ability.effect === 'shield' && state.buffs.shield) {
      toast('Your spare lighter is already armed. It is very patient.');
      return;
    }
    c.preAbility = c.preAbility === ability.id ? null : ability.id;
    Sound.click();
    render();
  }

  function setWager(value) {
    const c = state.check;
    if (!c || c.result || c.rolling) return;
    c.wager = clamp(value || 1, 1, Math.max(1, state.chips));
    Sound.click();
    render();
  }

  function updateWagerFill() {
    const range = document.getElementById('wager-range');
    if (!range) return;
    const min = Number(range.min) || 1;
    const max = Number(range.max) || 1;
    const value = Number(range.value) || min;
    const pct = max > min ? ((value - min) / (max - min)) * 100 : 100;
    range.style.setProperty('--pct', pct.toFixed(1) + '%');
    range.style.background = 'linear-gradient(90deg, var(--pink) ' + pct.toFixed(1) +
      '%, rgba(255,255,255,0.12) ' + pct.toFixed(1) + '%)';
  }

  function updateWagerUI() {
    const c = state.check;
    if (!c) return;
    const amount = document.getElementById('wager-amount');
    const win = document.getElementById('wager-win');
    const lose = document.getElementById('wager-lose');
    if (amount) amount.textContent = c.wager;
    if (win) win.textContent = '+' + c.wager;
    if (lose) lose.textContent = '−' + c.wager;
    updateWagerFill();
  }

  function buildApplied(c) {
    const applied = { bonus: 0, force: false, mult: 1, mods: [] };
    if (state.buffs.boost > 0) {
      state.buffs.boost = 0;
      applied.bonus += 3;
      applied.mods.push('Lucky Streak +3');
    }
    const ability = currentAbility();
    if (c.preAbility && ability && (state.abilities[ability.id] || 0) > 0) {
      state.abilities[ability.id] = Math.max(0, (state.abilities[ability.id] || 0) - 1);
      switch (ability.effect) {
        case 'force':
          applied.force = true;
          applied.mods.push(ability.name);
          break;
        case 'boost':
          applied.bonus += ability.amount || 3;
          applied.mods.push(ability.name + ' +' + (ability.amount || 3));
          break;
        case 'chips':
          changeChips(ability.amount || 2);
          applied.mods.push(ability.name + ' +' + (ability.amount || 2) + ' chips');
          toast('+' + (ability.amount || 2) + ' chips from ' + ability.name + '. The House pretends not to notice.');
          break;
        case 'multiply':
          applied.mult = Math.max(applied.mult, ability.multiplier || 2);
          applied.mods.push(ability.name + ' ×' + (ability.multiplier || 2));
          break;
        case 'shield':
          state.buffs.shield = true;
          applied.mods.push(ability.name + ' armed');
          toast(ability.name + ' armed. Your next loss is on the other one.');
          break;
        case 'reroll':
          state.rerolls += 1;
          applied.mods.push(ability.name + ' +1 reroll');
          toast('+1 reroll token. It smells like a coin.');
          break;
        default:
          break;
      }
    }
    return applied;
  }

  async function startRoll(isReroll) {
    const c = state.check;
    if (!c || c.rolling) return;

    if (isReroll) {
      if (!c.result || c.result.success || c.rerolled || state.rerolls < 1) return;
      state.rerolls -= 1;
      c.rerolled = true;
    } else {
      if (c.result) return;
      c.applied = buildApplied(c);
    }

    c.result = null;
    c.roll = null;
    c.rolling = true;
    const pending = buildResult();
    Sound.roll();
    render();

    await animateDie(pending.roll, isReroll);
    if (state.check !== c || state.screen !== 'check') return;

    c.rolling = false;
    c.roll = pending.roll;
    c.result = pending;
    render();

    const r = c.result;
    if (!r) return;
    if (r.nat20) Sound.jackpot();
    else if (r.success) Sound.win();
    else if (r.nat1) Sound.bigLose();
    else Sound.lose();
  }

  async function animateDie(target, isReroll) {
    const die = document.getElementById('die');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (die && window.Die3D) {
      const duration = reduced ? 0 : (isReroll ? 720 : 980);
      const ticker = window.setInterval(() => Sound.tick(rand(6)), 72);
      // The race matters: animation frames stall in a background tab, and the
      // House does not get to keep the game hanging because you looked away.
      await Promise.race([
        window.Die3D.spin(die, target, { duration: duration }),
        sleep(duration + 500)
      ]);
      window.clearInterval(ticker);
      return;
    }
    const fallback = document.getElementById('die-fallback');
    const spins = 12;
    for (let i = 0; i < spins; i++) {
      if (fallback) fallback.textContent = 1 + rand(20);
      Sound.tick(i);
      await sleep(isReroll ? 42 : 55);
    }
  }

  function buildResult() {
    const c = state.check;
    const option = c.option;
    const dc = effectiveDC(option);
    const statVal = finalStats()[option.stat];
    const bonus = c.applied ? c.applied.bonus : 0;
    const roll = 1 + rand(20);
    const total = roll + statVal + bonus;
    const force = !!(c.applied && c.applied.force);
    const success = force || total >= dc;
    const nat20 = roll === 20 && !force;
    const nat1 = roll === 1 && !force;
    const parts = [];
    let delta = 0;
    const used = { double: false, insurance: false, shield: false };

    if (success) {
      let base = c.wager * (nat20 ? 2 : 1);
      let mult = (c.applied && c.applied.mult) || 1;
      if (mult > 1) {
        parts.push({ label: 'HERO POWER — payout multiplied', val: '×' + mult });
      }
      if (state.buffs.double) {
        mult *= 2;
        used.double = true;
        parts.push({ label: 'DOUBLE VISION — payout doubled', val: '×2' });
      }
      base *= mult;
      delta += base;
      parts.push({ label: nat20 ? 'NATURAL 20 — jackpot payout' : 'Wager won', val: '+' + base });

      if (total - dc >= 5) {
        delta += 1;
        parts.push({ label: 'Style bonus (beat the House by 5+)', val: '+1' });
      }
      if (c.context !== 'boss') {
        const stipend = 1 + (state.originId === 'keno' ? 2 : 0);
        delta += stipend;
        parts.push({ label: state.originId === 'keno' ? 'KENO KID — scene cut' : 'Scene stipend', val: '+' + stipend });
      }
    } else {
      let loss = c.wager + (nat1 ? 1 : 0);
      if (state.buffs.shield) {
        used.shield = true;
        loss = 0;
        parts.push({ label: 'SPARE LIGHTER — loss covered', val: '−0', neg: true });
      } else if (state.buffs.insurance) {
        used.insurance = true;
        loss = 0;
        parts.push({ label: 'HOUSE ERROR — loss covered', val: '−0', neg: true });
      } else {
        loss = Math.min(loss, state.chips);
        delta -= loss;
        parts.push({ label: nat1 ? 'NATURAL 1 — extra burn' : 'Wager lost', val: '−' + loss, neg: true });
      }
    }

    const lucky = roll === state.luckyNumber;
    if (lucky) {
      const amount = state.originId === 'prophet' ? 3 : 1;
      delta += amount;
      parts.push({ label: 'LUCKY NUMBER ' + roll + '!', val: '+' + amount });
    }

    if (force) {
      const power = currentAbility();
      parts.unshift({ label: (power ? power.name : 'HERO POWER') + ' — the dice were overruled', val: 'FORCED' });
    }

    return {
      roll: roll,
      total: total,
      dc: dc,
      success: success,
      nat20: nat20,
      nat1: nat1,
      force: force,
      bonus: bonus,
      statVal: statVal,
      delta: delta,
      parts: parts,
      lucky: lucky,
      used: used
    };
  }

  function continueCheck() {
    const c = state.check;
    if (!c || !c.result) return;
    const r = c.result;

    if (r.used.double) state.buffs.double = false;
    if (r.used.shield) state.buffs.shield = false;
    else if (r.used.insurance) state.buffs.insurance = false;

    changeChips(r.delta);
    state.runStats.checks++;
    if (r.success) state.runStats.wins++;
    if (r.nat20) state.runStats.nat20++;
    if (r.nat1) state.runStats.nat1++;
    state.runStats.biggestWager = Math.max(state.runStats.biggestWager, c.wager);

    const context = c.context;
    state.check = null;

    if (state.chips <= 0) {
      endRun('broke');
      return;
    }

    if (context === 'boss') {
      if (r.success) state.boss.wins++;
      else state.boss.losses++;
      if (state.boss.wins >= 2) {
        endRun('jackpot');
        return;
      }
      if (state.boss.losses >= 2) {
        endRun('house');
        return;
      }
      state.boss.round++;
      state.screen = 'boss';
      Sound.click();
      render();
      return;
    }

    state.sceneIndex++;
    if (state.sceneIndex >= state.scenes.length) {
      state.screen = 'boss-intro';
      Sound.cash();
      render();
      return;
    }
    setupPit();
    state.screen = 'pit';
    Sound.click();
    render();
  }

  /* ------------------------------------------------------------------ */
  /*  Endings                                                            */
  /* ------------------------------------------------------------------ */
  function endRun(type) {
    if (state.screen === 'end') return;
    const end = D.ENDINGS[type] || D.ENDINGS.broke;
    state.ending = type;
    state.finalScore = Math.max(0, state.chips + (end.bonus || 0));
    state.newBest = state.finalScore > save.best;
    if (state.newBest) save.best = state.finalScore;
    save.runs += 1;
    if (type === 'jackpot') save.jackpots += 1;
    persist();
    state.screen = 'end';
    state.check = null;
    if (type === 'jackpot') Sound.jackpot();
    else if (type === 'cashout') Sound.cash();
    else Sound.bigLose();
    render();
  }

  /* ------------------------------------------------------------------ */
  /*  Shop                                                               */
  /* ------------------------------------------------------------------ */
  function useShopItem(id) {
    if (!state.pit || state.slot.spinning) return;
    const item = D.SHOP.filter((i) => i.id === id)[0];
    if (!item) return;
    if (state.pit.bought[id]) return;
    if (state.chips < item.price + 1) {
      toast('The shop will not take your last chip. It needs you alive to keep shopping.');
      return;
    }
    changeChips(-item.price);
    state.pit.bought[id] = true;
    let notice = '';

    switch (id) {
      case 'reroll':
        state.rerolls++;
        notice = 'You bought a reroll token. It is warm and faintly judgmental.';
        break;
      case 'boost':
        state.buffs.boost = 1;
        notice = 'You light the Lucky Cigarette. +3 on your next roll. The smoke spells "WHY".';
        break;
      case 'insurance':
        state.buffs.insurance = true;
        notice = 'The House sold you insurance against the House. The paperwork is a napkin.';
        break;
      case 'mystery': {
        const box = weighted([
          { label: 'nothing but a button and a smell.', amount: 0, weight: 14 },
          { label: '+2 chips and a cough drop.', amount: 2, weight: 20 },
          { label: '+4 chips.', amount: 4, weight: 20 },
          { label: '+6 chips. Gary is sweating.', amount: 6, weight: 18 },
          { label: '+8 chips!', amount: 8, weight: 14 },
          { label: '+10 chips and a coupon for more chips.', amount: 10, weight: 9 },
          { label: '+15 chips. The box is warm.', amount: 15, weight: 4 },
          { label: '+25 chips. The box was a piñata.', amount: 25, weight: 1 }
        ]);
        changeChips(box.amount);
        notice = 'You open the Mystery Box: ' + box.label;
        break;
      }
      case 'gary': {
        const card = weighted(D.CARDS);
        const result = applyCard(card);
        notice = 'Gary scratches a card with his thumbnail and hands you ' + card.emoji + ' ' + card.name + ' — ' + result;
        break;
      }
      default:
        notice = 'You bought something. It is already regretting it.';
    }

    state.pit.notice = notice;
    Sound.cash();
    toast(notice);
    render();
  }

  /* ------------------------------------------------------------------ */
  /*  Slot machine                                                       */
  /* ------------------------------------------------------------------ */
  async function pullSlot() {
    if (!state.pit || state.slot.spinning || state.chips < 2) return;
    if (state.screen !== 'pit' || !state.pit.scratched) return;

    changeChips(-D.SLOT_COST);
    state.runStats.pulls++;
    state.slot.spinning = true;
    state.slot.win = false;
    state.slot.message = 'SPINNING…';
    Sound.lever();
    render();

    const finals = [weighted(D.SLOT), weighted(D.SLOT), weighted(D.SLOT)];
    const timer = window.setInterval(() => {
      const reels = document.querySelectorAll('[data-reel]');
      reels.forEach((el) => {
        el.textContent = pick(D.SLOT).emoji;
      });
      Sound.tick(rand(6));
    }, 65);

    await sleep(820);
    window.clearInterval(timer);

    if (state.screen !== 'pit') {
      state.slot.spinning = false;
      state.slot.message = 'THE SPIN WAS VOID. THE HOUSE KEEPS THE CHIP.';
      return;
    }

    for (let i = 0; i < 3; i++) {
      await sleep(200);
      if (state.screen !== 'pit') {
        state.slot.spinning = false;
        return;
      }
      const el = document.querySelectorAll('[data-reel]')[i];
      if (el) {
        el.classList.remove('is-spin');
        el.textContent = finals[i].emoji;
      }
      Sound.tick(i * 3);
    }

    const ids = finals.map((f) => f.id);
    let payout = 0;
    let message = '';

    if (ids[0] === ids[1] && ids[1] === ids[2]) {
      payout = finals[0].triple;
      message = finals[0].id === 'clover'
        ? '🍀🍀🍀 THE CLOVER. THE HOUSE HAS GONE QUIET. ' + payout + ' CHIPS.'
        : 'THREE ' + finals[0].emoji + ' — THE HOUSE PAYS ' + payout + ' CHIPS AND REMEMBERS YOUR FACE.';
    } else if (ids[0] === ids[1] || ids[1] === ids[2] || ids[0] === ids[2]) {
      payout = D.SLOT_PAIR_PAY;
      message = 'A PAIR. YOUR CHIP COMES BACK. THE HOUSE CALLS IT A WIN.';
    } else {
      payout = 0;
      message = pick([
        'NOTHING. THE HOUSE THANKS YOU FOR YOUR PATRONAGE.',
        'NO MATCH. THE MACHINE WHISPERS "SKILL ISSUE."',
        'THE REELS LAND ON YOUR HOPES AND CRUSH THEM. NO PAYOUT.'
      ]);
    }

    state.slot.reels = finals.map((f) => f.emoji);
    state.slot.win = payout > 0;
    state.slot.spinning = false;
    state.slot.message = message;
    if (payout > 0) {
      changeChips(payout);
      Sound.win();
    } else {
      Sound.lose();
    }
    render();
  }

  /* ------------------------------------------------------------------ */
  /*  Cash out + sharing                                                 */
  /* ------------------------------------------------------------------ */
  function onCashout() {
    if (!state.pit) return;
    if (!state.pit.confirmCash) {
      state.pit.confirmCash = true;
      Sound.click();
      render();
      return;
    }
    endRun('cashout');
  }

  function shareRun() {
    const end = D.ENDINGS[state.ending] || D.ENDINGS.broke;
    const tier = D.TIERS.filter((t) => state.finalScore >= t.min)[0] || D.TIERS[D.TIERS.length - 1];
    const lighter = lighterObj();
    const url = window.location.href.split('#')[0];
    const text = 'I played LIGHTERS & LOTTERY as ' + state.name +
      (lighter ? ', ' + lighter.name : '') + '. ' + end.title + ' — ' +
      fmt(state.finalScore) + ' chips. Ranking: ' + tier.title + '. Play: ' + url;

    const done = () => toast('Brag copied. Go ruin someone’s day.');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      done();
    } catch (err) {
      toast('Copy failed. Screenshot it like a winner.');
    }
    document.body.removeChild(area);
  }

  /* ------------------------------------------------------------------ */
  /*  Events                                                             */
  /* ------------------------------------------------------------------ */
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    switch (action) {
      case 'start':
        beginCreation();
        break;

      case 'howto':
        openHowto();
        break;

      case 'close-howto':
        closeHowto();
        break;

      case 'mute': {
        save.muted = !save.muted;
        persist();
        document.querySelectorAll('[data-action="mute"]').forEach((button) => {
          button.textContent = save.muted ? '🔇' : '🔊';
          button.title = save.muted ? 'Unmute' : 'Mute';
          button.setAttribute('aria-label', save.muted ? 'Unmute sound' : 'Mute sound');
        });
        if (!save.muted) Sound.click();
        break;
      }

      case 'random-name': {
        state.name = randomName();
        const input = document.getElementById('name-input');
        if (input) {
          input.value = state.name;
          input.focus();
        }
        Sound.click();
        break;
      }

      case 'create-next': {
        const input = document.getElementById('name-input');
        if (input) {
          const value = input.value.trim().slice(0, 26);
          state.name = value || randomName();
        }
        state.screen = 'create2';
        Sound.click();
        render();
        break;
      }

      case 'create-back': {
        if (state.screen === 'create2') state.screen = 'create1';
        else if (state.screen === 'create3') state.screen = 'create2';
        Sound.click();
        render();
        break;
      }

      case 'pick-lighter':
        state.lighterId = el.dataset.id;
        Sound.click();
        render();
        break;

      case 'reroll-scratch': {
        state.scratchOff = D.makeScratchOff();
        Sound.cash();
        toast('Fresh from the NJ Lottery: ' + state.scratchOff.name + ' — top prize ' + state.scratchOff.prize + '.');
        render();
        break;
      }

      case 'create2-next':
        if (state.lighterId) {
          state.screen = 'create3';
          Sound.click();
          render();
        }
        break;

      case 'pick-origin':
        state.originId = el.dataset.id;
        Sound.click();
        render();
        break;

      case 'pick-number':
        state.luckyNumber = parseInt(el.dataset.n, 10) || 7;
        Sound.click();
        render();
        break;

      case 'begin-run':
        beginRun();
        break;

      case 'choose-option':
        startCheck(parseInt(el.dataset.index, 10));
        break;

      case 'toggle-ability':
        toggleAbility();
        break;

      case 'set-wager':
        setWager(parseInt(el.dataset.w, 10));
        break;

      case 'roll':
        startRoll(false);
        break;

      case 'reroll':
        startRoll(true);
        break;

      case 'check-continue':
        continueCheck();
        break;

      case 'cancel-check':
        cancelCheck();
        break;

      case 'boss-sit':
        state.screen = 'boss';
        Sound.click();
        render();
        break;

      case 'slot-pull':
        pullSlot();
        break;

      case 'buy':
        useShopItem(el.dataset.id);
        break;

      case 'cashout':
        onCashout();
        break;

      case 'next-scene':
        if (!state.slot.spinning) {
          state.screen = 'scene';
          Sound.click();
          render();
        }
        break;

      case 'play-again':
        beginCreation();
        break;

      case 'to-title':
        state = blankState('title');
        state.tagline = pick(D.TAGLINES);
        Sound.click();
        render();
        break;

      case 'copy-share':
        shareRun();
        break;

      default:
        break;
    }
  });

  document.addEventListener('input', (event) => {
    if (event.target.id === 'name-input') {
      state.name = event.target.value.slice(0, 26);
      return;
    }
    if (event.target.matches('[data-wager]')) {
      const c = state.check;
      if (!c || c.result || c.rolling) return;
      c.wager = clamp(parseInt(event.target.value, 10) || 1, 1, Math.max(1, state.chips));
      updateWagerUI();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.screen === 'howto') {
      closeHowto();
    }
  });

  /* ------------------------------------------------------------------ */
  /*  Go                                                                 */
  /* ------------------------------------------------------------------ */
  render();
})();
