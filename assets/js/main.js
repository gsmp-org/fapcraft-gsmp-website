/* Fapcraft site behaviour. Plain JS, no dependencies. */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ------------------------------------------------------------------ */
  /* Age gate. The site stays hidden (visibility: hidden) until a visitor  */
  /* confirms they are an adult. The answer stays in this browser only.    */
  /* ------------------------------------------------------------------ */

  let started = false;
  const gate = $('#gate');

  function unlock(animate) {
    try { localStorage.setItem('fc-age-ok', '1'); } catch (e) {}
    if (animate && !reduced) {
      root.classList.replace('locked', 'unlocking');
      root.classList.add('unlocked');
      gate.style.display = 'grid';
      gate.classList.add('is-leaving');
      gate.addEventListener('animationend', e => {
        if (e.target !== gate) return;
        gate.style.display = '';
        root.classList.remove('unlocking');
      });
    } else {
      root.classList.remove('locked');
      root.classList.add('unlocked');
    }
    start();
  }

  if (root.classList.contains('unlocked')) {
    start();
  } else {
    $('#gate-yes').addEventListener('click', () => unlock(true));
    $('#gate-yes').focus({ preventScroll: true });
    // Keep keyboard focus inside the dialog while it is open.
    gate.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = $$('button, a', gate);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  $('#reset-age').addEventListener('click', () => {
    try { localStorage.removeItem('fc-age-ok'); } catch (e) {}
    location.reload();
  });

  /* ------------------------------------------------------------------ */
  /* Pixel spawn egg (10 × 13), coloured like a Minecraft spawn egg.      */
  /* ------------------------------------------------------------------ */

  const EGG_ROWS = [[4, 5], [3, 6], [2, 7], [2, 7], [1, 8], [1, 8], [1, 8], [0, 9], [0, 9], [0, 9], [1, 8], [2, 7], [3, 6]];
  const EGG_SPOTS = ['5,2', '6,3', '2,5', '3,5', '3,6', '6,6', '7,7', '6,7', '1,8', '4,9', '5,9', '4,10', '7,10', '3,11'];
  const EGG_SHINE = ['4,1', '3,2', '2,4'];

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * (1 + amt))));
    return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
  }

  function eggSVG(a, b) {
    const inside = (x, y) => y >= 0 && y < EGG_ROWS.length && x >= EGG_ROWS[y][0] && x <= EGG_ROWS[y][1];
    let rects = '';
    EGG_ROWS.forEach(([x0, x1], y) => {
      for (let x = x0; x <= x1; x++) {
        const key = `${x},${y}`;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        let fill = EGG_SPOTS.includes(key) ? b : a;
        if (edge) fill = shade(fill.startsWith('#') ? fill : a, -0.38);
        if (EGG_SHINE.includes(key)) fill = shade(a, 0.45);
        rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${fill}"/>`;
      }
    });
    return `<svg viewBox="0 0 10 13" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
  }

  $$('.egg-slot').forEach(el => { el.innerHTML = eggSVG(el.dataset.a, el.dataset.b); });

  /* ------------------------------------------------------------------ */
  /* Roster                                                              */
  /* ------------------------------------------------------------------ */

  const GIRLS = [
    { name: 'Jenny', state: 'done', a: '#322640', b: '#c11a85', id: 'sexmod:jenny', voice: '@Lizzywaffler',
      line: 'The first one ported. Her full menu at the 1.12.2 prices; for doggy she walks to the nearest bed first.' },
    { name: 'Ellie', state: 'done', a: '#161616', b: '#980000', id: 'sexmod:ellie', voice: '@EndymionVA',
      line: 'Carry scene, cowgirl and missionary at a bed. She crouches under low ceilings.' },
    { name: 'Bia', state: 'done', a: '#724530', b: '#6eb24b', id: 'sexmod:bia', voice: '@MissMoonified',
      line: 'Talk opens a second menu, then she leads you to a bed. Her leaves hide under a helmet.' },
    { name: 'Slime girl', state: 'done', a: '#c8eca4', b: '#7dcc6a', id: 'sexmod:slime_girl', voice: 'none',
      line: 'Scenes now start from her menu; walking near her does nothing. Pregnancy is not ported yet.' },
    { name: 'Bee', state: 'done', a: '#fed668', b: '#43241b', id: 'sexmod:bee', voice: 'none',
      line: 'She flies. Tame her and she carries a 27-slot chest for you and follows you home.' },
    { name: 'Luna', state: 'done', a: '#78443b', b: '#792946', id: 'sexmod:luna', voice: '@MacStarVA',
      line: 'The cat girl. She takes payment in fish, and creepers keep their distance from her.' },
    { name: 'Allie', state: 'done', a: '#77edfe', b: '#ffffff', id: 'sexmod:allie', voice: 'not credited', note: 'no egg in 1.12.2; colours from her texture',
      line: 'Rub her lamp for 95 ticks and she appears two blocks ahead. The lamp holds three wishes.' },
    { name: 'Kobold', state: 'wait', a: '#ffd0ac', b: '#b94a4a', id: 'kobold tribes', voice: '@FlirtyFawn696', note: 'tribe egg in 1.12.2; colours from her texture',
      line: 'Tribes that take on tasks, ordered with the Dragon Staff. The egg loop needs a decision first.' },
    { name: 'Goblin', state: 'wait', a: '#009a00', b: '#004c00', id: 'goblin lairs', voice: 'not credited',
      line: 'Lairs with a queen on her throne, gold thieves to catch, goblins to carry on your shoulder.' },
    { name: 'Galath', state: 'wait', a: '#ff0000', b: '#ff0000', id: 'boss', voice: 'not credited',
      line: 'A flying boss fight, then riding her with boost charges. She needs a new way to be befriended.' },
    { name: 'Manglelie', state: 'out', a: '#f9f9f9', b: '#817ac6', id: 'not ported', voice: 'none',
      line: 'Left out on purpose, together with the forced scenes.' },
  ];
  const STATE_LABEL = { done: 'Ported', wait: 'Decision', out: 'Left out' };

  const grid = $('#roster-grid');
  grid.innerHTML = GIRLS.map((g, i) => `
    <article class="girl reveal" data-state="${g.state}" tabindex="0" style="--egg-a:${g.a};--d:${(i % 4) * 70}ms">
      <div class="girl__top"><span>${String(i + 1).padStart(2, '0')}</span><span class="girl__state">${STATE_LABEL[g.state]}</span></div>
      <div class="girl__egg" aria-hidden="true">${eggSVG(g.a, g.b)}</div>
      <h3>${esc(g.name)}</h3>
      <p class="girl__line">${esc(g.line)}</p>
      <div class="girl__more"><div>
        <dl class="girl__facts">
          <dt>id</dt><dd>${esc(g.id)}</dd>
          <dt>voice</dt><dd>${esc(g.voice)}</dd>
          <dt>egg</dt><dd><i class="swatch" style="background:${g.a}"></i>${g.a} <i class="swatch" style="background:${g.b}"></i>${g.b}</dd>
          ${g.note ? `<dt>note</dt><dd>${esc(g.note)}</dd>` : ''}
        </dl>
      </div></div>
    </article>`).join('');

  // Touch screens have no hover: a tap opens a card, a second tap closes it.
  grid.addEventListener('click', e => {
    const card = e.target.closest('.girl');
    if (!card) return;
    $$('.girl.is-open', grid).forEach(c => c !== card && c.classList.remove('is-open'));
    card.classList.toggle('is-open');
  });

  /* ------------------------------------------------------------------ */
  /* Everything below starts once the visitor is past the gate.          */
  /* ------------------------------------------------------------------ */

  function start() {
    if (started) return;
    started = true;
    requestAnimationFrame(() => requestAnimationFrame(() => $('.hero').classList.add('is-in')));
    setupReveal();
    setupNav();
    setupDeob();
    setupServer();
    setupTerminal();
    setupSteps();
  }

  /* Reveal on scroll + number counters ------------------------------- */

  function countUp(el) {
    const to = +el.dataset.count;
    if (reduced) { el.textContent = to; return; }
    const dur = 1400, t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function setupReveal() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('[data-count]', en.target).forEach(countUp);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.reveal, .meter').forEach(el => io.observe(el));
    $$('.ledger__row').forEach((el, i) => el.style.setProperty('--d', `${(i % 8) * 50}ms`));
  }

  /* Nav: hide on the way down, show on the way up; progress line ------ */

  function setupNav() {
    const nav = $('#nav'), bar = $('#scroll-progress');
    let lastY = scrollY, ticking = false;
    const update = () => {
      const y = scrollY, max = document.body.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      nav.classList.toggle('is-scrolled', y > 30);
      nav.classList.toggle('is-hidden', y > 400 && y > lastY + 4);
      if (y < lastY - 4) nav.classList.remove('is-hidden');
      lastY = y;
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    // Highlight the link of the section in the middle of the screen (none for unlinked sections).
    const links = $$('.nav__links a');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach(s => io.observe(s));
  }

  /* Deobfuscator: scrambled ZKM-style names resolve into real ones ----- */

  const DEOB = [
    [
      ['class ', 'k'], ['a1', 'x', 'JennyEntity'], [' extends ', 'k'], ['Lb', 'x', 'AbstractGirlNpcEntity'], [' {', 's'],
    ],
    [
      ['  ', 's'], ['void ', 'k'], ['ʼ', 'x', 'openActionMenu'], ['(', 's'], ['ˊ', 'x', 'EntityPlayer'], [' p) {', 's'],
    ],
    [
      ['  ', 's'], ['registerSpawnEntity', 'n'], ['("jenny", ', 's'], ['c3', 'x', 'NpcType'], ['.', 's'], ['ᐝ', 'x', 'JENNY'], [', …);', 's'],
    ],
    [
      ['  ', 's'], ['// 1.12.2 → 26.1.2: ', 's'], ['47 packets', 'x', '2 payloads'], [', server checks all', 's'],
    ],
    [
      ['}', 's'],
    ],
  ];
  const JUNK = 'ʼˊˋᐝıIl1|ilĺ0OoΟ';

  function setupDeob() {
    const box = $('#deob'), status = $('#deob-status');
    const render = progress => {
      box.innerHTML = DEOB.map(line => '<span class="deob__line">' + line.map(([txt, cls, real]) => {
        if (!real) return `<span class="t-${cls}">${esc(txt)}</span>`;
        const n = real.length, done = Math.floor(n * progress);
        let s = real.slice(0, done);
        for (let i = done; i < n; i++) s += progress === 0 && i >= txt.length ? '' : JUNK[(Math.random() * JUNK.length) | 0];
        if (progress === 0) s = txt;
        return `<span class="t-${progress >= 1 ? 'n' : 'x'}">${esc(s)}</span>`;
      }).join('') + '</span>').join('');
    };

    if (reduced) { render(1); status.textContent = 'resolved'; status.classList.add('is-done'); return; }

    const cycle = async () => {
      for (;;) {
        status.textContent = 'obfuscated'; status.classList.remove('is-done');
        render(0);
        await wait(1600);
        status.textContent = 'resolving';
        const steps = 34;
        for (let i = 1; i <= steps; i++) { render(i / steps); await wait(45); }
        status.textContent = 'resolved'; status.classList.add('is-done');
        await wait(4200);
      }
    };
    cycle();
  }

  /* Server check simulator -------------------------------------------- */

  const SCENARIOS = {
    ok:    { packet: 'RequestGirlActionPayload {\n  entityId: 412,\n  optionId: "blowjob"\n}', fail: null,
             ok: 'Accepted. Payment taken, the scene starts on the server and every nearby player sees the same thing.' },
    far:   { packet: 'RequestGirlActionPayload {\n  entityId: 412,\n  optionId: "blowjob"\n}', fail: 'range', why: '9.4 blocks (max 6)',
             no: 'Refused. The girl must be within 6 blocks of the player who asks. During a scene, walking past 12 blocks ends it.' },
    owner: { packet: 'RequestGirlActionPayload {\n  entityId: 977,\n  optionId: "strip"\n}', fail: 'owner', why: 'belongs to another player',
             no: "Refused. Another player's companion only answers her master." },
    busy:  { packet: 'RequestGirlActionPayload {\n  entityId: 412,\n  optionId: "doggy"\n}', fail: 'busy', why: 'already in a scene',
             no: 'Refused. A scene in progress cannot be joined or taken over by a second player.' },
    pay:   { packet: 'RequestGirlActionPayload {\n  entityId: 305,\n  optionId: "sex"\n}', fail: 'pay', why: 'needs 3 raw cod',
             no: "Refused. Luna wants 3 raw cod and the player has none. Nothing is taken, nothing starts." },
    hack:  { packet: 'RequestGirlActionPayload {\n  entityId: 412,\n  optionId: "give_diamonds"\n}', fail: 'who', why: 'not in her menu',
             no: 'Ignored. The id is matched against the girl\'s own option list, and the packet carries no player id: the server uses the connection\'s player.' },
  };
  const ORDER = ['who', 'range', 'owner', 'busy', 'pay'];

  function setupServer() {
    const packet = $('#packet'), result = $('#result');
    const items = Object.fromEntries(ORDER.map(c => [c, $(`#checks [data-c="${c}"]`)]));
    let run = 0;

    async function play(key) {
      const id = ++run, sc = SCENARIOS[key];
      ORDER.forEach(c => { items[c].className = ''; $('.r', items[c]).textContent = ''; });
      result.className = 'flow__result';
      result.innerHTML = '<span>checking…</span>';
      packet.textContent = sc.packet;
      const box = packet.parentElement;
      box.classList.remove('is-sending'); void box.offsetWidth; box.classList.add('is-sending');
      await wait(450);
      let failed = false;
      for (const c of ORDER) {
        if (id !== run) return;
        const li = items[c];
        if (failed) { li.classList.add('is-skip'); continue; }
        li.classList.add('is-active');
        await wait(380);
        if (id !== run) return;
        li.classList.remove('is-active');
        if (sc.fail === c) { li.classList.add('is-fail'); $('.r', li).textContent = sc.why; failed = true; }
        else { li.classList.add('is-pass'); $('.r', li).textContent = 'ok'; }
      }
      await wait(200);
      if (id !== run) return;
      result.classList.add(failed ? 'is-no' : 'is-ok');
      result.textContent = failed ? sc.no : sc.ok;
    }

    const buttons = $$('.scenario button');
    buttons.forEach(b => b.addEventListener('click', () => {
      buttons.forEach(x => x.setAttribute('aria-checked', String(x === b)));
      play(b.dataset.s);
    }));
    // Arrow keys move between options, as in any radio group.
    $('.scenario').addEventListener('keydown', e => {
      const i = buttons.indexOf(document.activeElement);
      if (i < 0 || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const n = buttons[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length];
      n.focus(); n.click();
    });

    // First run when the panel scrolls into view.
    const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { play('ok'); io.disconnect(); } }, { threshold: 0.4 });
    io.observe($('.flow'));
  }

  /* Terminal ------------------------------------------------------------ */

  const TERM = {
    build: {
      cmd: 'cd neoforge && ./gradlew build',
      out: [
        ['dim', '> Task :migrateLegacyAssets'],
        ['dim', '  models, animations, textures, sounds, lang from ../src/main/resources'],
        ['dim', '> Task :compileJava'],
        ['dim', '> Task :test'],
        ['ok', 'BUILD SUCCESSFUL'],
        ['', 'jar written to build/libs/'],
      ],
    },
    test: {
      cmd: './gradlew runGameTestServer',
      out: [
        ['dim', 'Starting GameTest server (no eula, no players)'],
        ['dim', '  JennyGameTests · EllieGameTests · BiaGameTests · SlimeGirlGameTests'],
        ['dim', '  BeeGirlGameTests · LunaGameTests · AllieGameTests · CompanionGameTests'],
        ['dim', '  range · ownership · prices · busy · other players · refusals'],
        ['ok', 'All 60 required tests passed :)'],
      ],
    },
    client: {
      cmd: './gradlew runClient',
      out: [
        ['dim', 'Launching a development client'],
        ['dim', 'NeoForge 26.1.2.130 · GeckoLib 5.5.3'],
        ['', 'Spawn eggs are in the Spawn Eggs tab; Allie\'s lamp is under Tools.'],
      ],
    },
  };

  function setupTerminal() {
    const body = $('#term'), copy = $('#copy'), tabs = $$('.term__tabs button');
    let current = 'build', run = 0;

    async function type(key) {
      const id = ++run, t = TERM[key];
      current = key;
      let typed = '';
      const prompt = '<span class="p">~/fapcraft-gsmp $</span> ';
      for (const ch of t.cmd) {
        if (id !== run) return;
        typed += ch;
        body.innerHTML = prompt + `<span class="c">${esc(typed)}</span><span class="cur"></span>`;
        await wait(22 + Math.random() * 40);
      }
      let html = prompt + `<span class="c">${esc(t.cmd)}</span>\n`;
      for (const [cls, line] of t.out) {
        await wait(260);
        if (id !== run) return;
        html += `<span class="${cls}">${esc(line)}</span>\n`;
        body.innerHTML = html + '<span class="cur"></span>';
      }
    }

    tabs.forEach(b => b.addEventListener('click', () => {
      tabs.forEach(x => x.setAttribute('aria-selected', String(x === b)));
      type(b.dataset.t);
    }));

    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(TERM[current].cmd);
        copy.textContent = 'copied'; copy.classList.add('is-done');
      } catch (e) {
        copy.textContent = 'select it';
      }
      setTimeout(() => { copy.textContent = 'copy'; copy.classList.remove('is-done'); }, 1600);
    });

    const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { type('build'); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(body);
  }

  /* Install steps ------------------------------------------------------- */

  const STEPS = {
    prism: [
      'Install <b>Prism Launcher</b> from prismlauncher.org.',
      'Create a new instance, press <b>Modrinth</b> and search for "More FPS [FORGE]".',
      'In the version filter, pick <b>1.12.2</b> and install it.',
      'Start it once, then close it.',
      'Right-click the instance → <b>Edit</b> → <b>Mods</b> → <b>Open Folder</b>.',
      'Put the downloaded <b>.jar</b> there and make sure it is enabled.',
      'Play. You get some performance mods too.',
    ],
    win: [
      'Install <b>Forge 1.12.2</b> from files.minecraftforge.net.',
      'Press <kbd>Win</kbd> + <kbd>R</kbd>, type <b>%appdata%</b> and press <kbd>Enter</kbd>.',
      'Open <b>.minecraft</b>, then <b>mods</b>.',
      'Put the downloaded <b>.jar</b> there.',
      'Start the Minecraft Launcher, pick the <b>Forge 1.12.2</b> profile and play.',
    ],
    nix: [
      'Install <b>Forge 1.12.2</b>, or use Prism Launcher as on the first tab.',
      'Linux: open <b>~/.minecraft/mods/</b>.',
      'macOS: open <b>~/Library/Application Support/minecraft/mods/</b>.',
      'Put the downloaded <b>.jar</b> there.',
      'Start the launcher with the <b>Forge 1.12.2</b> profile and play.',
    ],
  };

  function setupSteps() {
    const list = $('#steps'), tabs = $$('.steps__tabs button');
    const show = key => { list.innerHTML = STEPS[key].map((s, i) => `<li style="--i:${i}">${s}</li>`).join(''); };
    tabs.forEach(b => b.addEventListener('click', () => {
      tabs.forEach(x => x.setAttribute('aria-selected', String(x === b)));
      show(b.dataset.p);
    }));
    show('prism');
  }
})();
