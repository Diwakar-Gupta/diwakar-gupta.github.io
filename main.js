/* ==========================================================
   Diwakar Gupta — portfolio · main.js (no dependencies)
   ========================================================== */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const copyBtn = $('#copyEmail');
  const EMAIL = copyBtn ? copyBtn.dataset.email : '';
  const RESUME = 'https://drive.google.com/file/d/12HjAHrzkFlN9edmkt3uvvyck_C3hQrsW/view';

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── header + mobile nav ─────────────────────── */
  const header = $('#header');
  const onScroll = () => header?.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#hamburger');
  const links = $('#navLinks');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    links.classList.toggle('open', open);
  };
  burger?.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('.nav-link').forEach(a => a.addEventListener('click', () => setMenu(false)));

  // active section highlight
  const navMap = new Map($$('.nav-link').map(a => [a.getAttribute('href').slice(1), a]));
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navMap.forEach(a => a.classList.remove('active'));
      navMap.get(e.target.id)?.classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) secObs.observe(s); });

  /* ── reveal on scroll ────────────────────────── */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); revObs.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revObs.observe(el));

  /* ── count-up numbers ────────────────────────── */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countObs.unobserve(e.target);
      const el = e.target, to = +el.dataset.to;
      if (reduceMotion) return;
      const t0 = performance.now(), dur = 1400;
      const step = now => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      el.textContent = '0';
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('.count').forEach(el => countObs.observe(el));

  /* ── toast + copy email ──────────────────────── */
  const toast = $('#toast');
  let toastT;
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('show'), 1800);
  };
  const mailto = () => { location.href = 'mailto:' + EMAIL; };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); showToast('Email copied to clipboard'); }
    catch { mailto(); }
  };
  copyBtn?.addEventListener('click', copyEmail);

  /* ── minesweeper mini board ──────────────────── */
  const ms = $('#msGrid');
  if (ms) {
    const board = [
      'ooo1x1ooo',
      'oo12x21oo',
      'o12xxx1oo',
      '12xxxx2oo',
      'xxxxxx1oo',
      'xxF3xx1oo',
    ];
    board.forEach((row, r) => [...row].forEach((c, col) => {
      const s = document.createElement('span');
      if (c === 'o') s.className = 'o';
      else if (c === 'F') { s.className = 'f'; s.textContent = '⚑'; }
      else if (/\d/.test(c)) { s.className = 'o n' + c; s.textContent = c; }
      if (r === 3 && col === 6) s.classList.add('cur');
      ms.appendChild(s);
    }));
  }

  /* ── pipeline simulation ─────────────────────── */
  const svg = $('.pipe-svg');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const layer = $('#packets');
    const path = id => document.getElementById(id);
    const P = { in: path('p-in'), fn: path('p-fn'), sf: path('p-sf'), db: path('p-db'), retry: path('p-retry'), dlq: path('p-dlq') };
    const len = {}; for (const k in P) len[k] = P[k].getTotalLength();
    const nodes = $$('.node', svg);
    const nodeAt = { in: nodes[1], fn: nodes[2], sf: nodes[3], db: nodes[4], retry: nodes[2], dlq: nodes[5] };
    const flash = n => { if (!n) return; n.classList.remove('flash'); void n.getBBox(); n.classList.add('flash'); };

    const stats = { synced: 0, retried: 0, dlq: 0 };
    const sEl = { synced: $('#sSynced'), retried: $('#sRetried'), dlq: $('#sDlq') };
    const fmt = n => n.toLocaleString('en-US');
    const bump = k => { stats[k]++; sEl[k].textContent = fmt(stats[k]); };

    const log = $('#pipeLog');
    const ts = () => new Date().toTimeString().slice(0, 8);
    const addLog = (cls, msg) => {
      const li = document.createElement('li');
      const t = document.createElement('span'); t.className = 't'; t.textContent = ts();
      const m = document.createElement('span'); m.className = cls; m.textContent = msg;
      li.append(t, m);
      log.appendChild(li);
      while (log.children.length > 4) log.firstElementChild.remove();
    };

    const ENT = ['candidate', 'candidate', 'job', 'offer', 'employee'];
    const TRANSIENT = ['429 rate-limited', '503 upstream timeout', 'lock contention'];
    const POISON = ['Invalid location code', 'Missing field: department', 'Unknown requisition id'];
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const rid = () => Math.floor(10000 + Math.random() * 89999);

    const packets = [];
    const SPEED = 120; // viewBox units per second

    function spawn() {
      const r = Math.random();
      const dest = Math.random() < 0.55 ? 'sf' : 'db';
      const kind = r < 0.78 ? 'ok' : r < 0.95 ? 'retry' : 'dlq';
      const route = kind === 'ok' ? ['in', 'fn', dest] : kind === 'retry' ? ['in', 'fn', 'retry', dest] : ['in', 'fn', 'retry', 'dlq'];
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', 4);
      c.setAttribute('class', 'pkt');
      c.setAttribute('fill', 'currentColor');
      c.setAttribute('cx', -20);
      c.style.color = '#8b7cff';
      layer.appendChild(c);
      packets.push({ c, route, seg: 0, d: 0, kind, ent: pick(ENT), id: rid() });
    }

    function onSegmentEnd(p, seg) {
      flash(nodeAt[seg]);
      if (seg === 'fn' && p.kind !== 'ok') {
        p.c.style.color = '#fbbf24';
        bump('retried');
        addLog('warn', `↻ retry ${p.ent}#${p.id}: ${pick(TRANSIENT)}, backoff ${200 * (1 + Math.floor(Math.random() * 4))}ms`);
      }
      if (seg === 'retry') p.c.style.color = p.kind === 'dlq' ? '#fb7185' : '#4ade80';
      if (seg === 'sf' || seg === 'db') {
        bump('synced');
        if (Math.random() < 0.5 || p.kind === 'retry')
          addLog('ok', `✓ ${p.ent}#${p.id} → ${seg === 'sf' ? 'SuccessFactors' : 'Darwinbox'} ${40 + Math.floor(Math.random() * 180)}ms`);
      }
      if (seg === 'dlq') {
        bump('dlq');
        addLog('bad', `✗ ${p.ent}#${p.id} dead-lettered: "${pick(POISON)}" (grouped, customer notified once)`);
      }
    }

    let last = 0, acc = 0, running = false, raf = 0;
    function frame(now) {
      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      acc += dt;
      if (acc > 0.55) { acc = 0; spawn(); }
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        const seg = p.route[p.seg];
        p.d += SPEED * dt * (seg === 'retry' ? 0.6 : 1);
        if (p.d >= len[seg]) {
          onSegmentEnd(p, seg);
          p.seg++; p.d = 0;
          if (p.seg >= p.route.length) { p.c.remove(); packets.splice(i, 1); continue; }
        }
        const pt = P[p.route[p.seg]].getPointAtLength(p.d);
        p.c.setAttribute('cx', pt.x.toFixed(1));
        p.c.setAttribute('cy', pt.y.toFixed(1));
      }
      if (running) raf = requestAnimationFrame(frame);
    }
    const start = () => { if (running || reduceMotion) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const seed = (s, r, d) => {
      Object.assign(stats, { synced: s, retried: r, dlq: d });
      for (const k in stats) sEl[k].textContent = fmt(stats[k]);
    };
    if (reduceMotion) {
      seed(1204, 31, 2);
      addLog('ok', '✓ candidate#48213 → SuccessFactors 142ms');
      addLog('warn', '↻ retry job#20931: 429 rate-limited, backoff 400ms');
      addLog('ok', '✓ job#20931 → Darwinbox 88ms');
      addLog('bad', '✗ offer#71102 dead-lettered: "Invalid location code" (grouped)');
    } else {
      // warm start so the card never looks empty
      seed(1180 + Math.floor(Math.random() * 60), 27 + Math.floor(Math.random() * 6), 2);
      addLog('ok', `✓ candidate#${rid()} → SuccessFactors 142ms`);
      addLog('ok', `✓ employee#${rid()} → Darwinbox 96ms`);
      let inView = false;
      new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView && !document.hidden ? start() : stop(); }).observe(svg);
      document.addEventListener('visibilitychange', () => (document.hidden ? stop() : inView && start()));
    }
  }

  /* ── command palette ─────────────────────────── */
  const dlg = $('#palette');
  if (!dlg || typeof dlg.showModal !== 'function') { $('#paletteBtn')?.remove(); return; }
  const input = $('#palInput');
  const list = $('#palList');
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const kbdMod = $('#kbdMod');
  if (kbdMod) kbdMod.textContent = isMac ? '⌘' : 'Ctrl';

  const go = id => () => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  const open = url => () => window.open(url, '_blank', 'noopener');
  const CMDS = [
    { label: 'Selected work', grp: 'Section', run: go('work') },
    { label: 'System design', grp: 'Section', run: go('design') },
    { label: 'Open source & projects', grp: 'Section', run: go('projects') },
    { label: 'Experience', grp: 'Section', run: go('experience') },
    { label: 'Contact', grp: 'Section', run: go('contact') },
    { label: 'Switch to the new view', grp: 'Action', run: () => { location.href = 'particles/'; } },
    { label: 'Copy email address', grp: 'Action', run: copyEmail },
    { label: 'Send an email', grp: 'Action', run: mailto },
    { label: 'Open résumé', grp: 'Link', run: open(RESUME) },
    { label: 'Pepper: live site', grp: 'Project', run: open('https://diwakar-gupta.github.io/pepper/') },
    { label: 'Kaelix on crates.io', grp: 'Project', run: open('https://crates.io/crates/kaelix') },
    { label: 'Play Chess', grp: 'Project', run: open('https://diwakar-gupta.github.io/Chess/') },
    { label: 'Play Ludo', grp: 'Project', run: open('https://diwakar-gupta.github.io/ludo/') },
    { label: 'GitHub profile', grp: 'Link', run: open('https://github.com/Diwakar-Gupta') },
    { label: 'LinkedIn profile', grp: 'Link', run: open('https://linkedin.com/in/diwakargupta0/') },
  ];
  let shown = CMDS, sel = 0;

  function render() {
    const q = input.value.trim().toLowerCase();
    shown = CMDS.filter(c => (c.label + ' ' + c.grp).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(shown.length - 1, 0));
    list.innerHTML = shown.length
      ? shown.map((c, i) => `<li role="option" data-i="${i}" aria-selected="${i === sel}"><span>${c.label}</span><span class="grp">${c.grp}</span></li>`).join('')
      : '<li class="pal-empty">No matches</li>';
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }
  function runSel(i = sel) { const c = shown[i]; if (!c) return; dlg.close(); c.run(); }
  function openPalette() {
    if (dlg.open) return;
    input.value = ''; sel = 0; render();
    dlg.showModal(); input.focus();
  }
  $('#paletteBtn')?.addEventListener('click', openPalette);
  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', e => {
    const n = Math.max(shown.length, 1);
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % n; render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + n) % n; render(); }
    else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
  });
  list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) runSel(+li.dataset.i); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  addEventListener('keydown', e => {
    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dlg.open ? dlg.close() : openPalette(); }
    else if (e.key === '/' && !typing && !dlg.open) { e.preventDefault(); openPalette(); }
  });
})();
