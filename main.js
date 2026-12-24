/* Diwakar Gupta, portfolio. No dependencies. */
{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  $('year').textContent = new Date().getFullYear();

  /* ── Field mapper ────────────────────────────── */
  const PERSON = { 'Full name': 'Asha Rao', Email: 'Asha.Rao@example.com', City: 'Bengaluru', 'Joining date': '2027-01-11' };
  const CODES = { Bengaluru: 'BLR-01' };
  const RULES = ['As it is', 'Lowercase', 'Format date', 'Look up code'];
  const FIELDS = [
    { src: 'Email', rule: 'Lowercase', kind: 'email', sf: 'username', db: 'employee_email', wd: 'Email_Address' },
    { src: 'Joining date', rule: 'Format date', kind: 'date', sf: 'startDate', db: 'date_of_joining', wd: 'Hire_Date' },
    { src: 'City', rule: 'As it is', kind: 'code', sf: 'location', db: 'office_location', wd: 'Location_Reference' },
  ];
  const NAMES = { sf: 'SuccessFactors', db: 'Darwinbox', wd: 'Workday' };
  const formatDate = (iso, sys) => {
    const [y, m, d] = iso.split('-');
    return sys === 'sf' ? `/Date(${Date.UTC(y, m - 1, d)})/` : sys === 'db' ? `${d}-${m}-${y}` : iso;
  };
  const convert = (f, sys) => {
    const raw = PERSON[f.src], isDate = f.src === 'Joining date';
    if (f.rule === 'Format date' && !isDate) return { v: raw, err: `“${raw}” is not a date.` };
    if (f.rule === 'Look up code' && !CODES[raw]) return { v: raw, err: `No code exists for “${raw}”.` };
    const v = f.rule === 'Lowercase' ? raw.toLowerCase() : f.rule === 'Format date' ? formatDate(raw, sys) : f.rule === 'Look up code' ? CODES[raw] : raw;
    const good = { email: v.includes('@'), date: isDate && v === formatDate(raw, sys), code: Object.values(CODES).includes(v) }[f.kind];
    const need = { email: 'needs an email address.', date: `needs a date in ${NAMES[sys]}'s format.`, code: 'needs an office code. Try “Look up code”.' }[f.kind];
    return { v, err: good ? '' : `${f[sys]} ${need}` };
  };
  const options = (list, now) => list.map(o => `<option${o === now ? ' selected' : ''}>${o}</option>`).join('');
  $('maps').innerHTML = FIELDS.map((f, i) => `<div class="map"><b id="field${i}"></b>
    <select id="src${i}" data-i="${i}" data-k="src">${options(Object.keys(PERSON), f.src)}</select>
    <select id="rule${i}" data-i="${i}" data-k="rule">${options(RULES, f.rule)}</select></div>`).join('');
  const compile = () => {
    const sys = document.querySelector('[name=sys]:checked').value;
    const out = FIELDS.map((f, i) => {
      $('field' + i).textContent = f[sys];
      $('src' + i).setAttribute('aria-label', `Source for ${f[sys]}`);
      $('rule' + i).setAttribute('aria-label', `Rule for ${f[sys]}`);
      return { key: f[sys], ...convert(f, sys) };
    });
    const val = o => { const t = o.err ? 's' : 'b'; return `<${t}>${esc(o.v)}</${t}>`; };
    $('payload').innerHTML = sys === 'wd'
      ? '&lt;Worker&gt;\n' + out.map(o => `  &lt;${o.key}&gt;\n    ${val(o)}\n  &lt;/${o.key}&gt;`).join('\n') + '\n&lt;/Worker&gt;'
      : '{\n' + out.map(o => `  "${o.key}":\n    "${val(o)}"`).join(',\n') + '\n}';
    const bad = out.find(o => o.err);
    $('verdict').className = 'verdict' + (bad ? ' bad' : '');
    $('verdict').textContent = bad ? `Not ready: ${bad.err}` : `Ready to deploy to ${NAMES[sys]}.`;
  };
  $('maps').addEventListener('change', e => { FIELDS[e.target.dataset.i][e.target.dataset.k] = e.target.value; compile(); });
  $('system').addEventListener('change', compile);
  compile();

  /* ── One request, four kinds of day ──────────── */
  const GREY = '#6f6b85', BLUE = '#7fe0c3', RED = '#ff8a6b', INK = '#9b8cff';
  const DAYS = [
    { name: 'Everything works', steps: [
      ['Saved', 'The order is written down before anything else happens.', GREY],
      ['Sent', 'The shop asks the payment company to charge the card.', INK],
      ['Paid', 'The payment company says yes.', BLUE],
      ['Shipped', 'The rest of the shop hears about it.', BLUE]], tally: ['Once', 'Once', 'Order ships'] },
    { name: 'The payment company goes silent', steps: [
      ['Saved', 'The order is written down first, as always.', GREY],
      ['Sent', 'The request goes out, then nothing comes back.', INK],
      ['Wait', 'The charge may have worked. Sending it again could charge the customer twice.', RED],
      ['Check', 'So the shop asks what happened instead of guessing.', INK],
      ['Paid', 'It had worked. The order carries on.', BLUE]], tally: ['Once', 'Once', 'No double charge'] },
    { name: 'The payment company is too busy', steps: [
      ['Saved', 'The order is written down first, as always.', GREY],
      ['Refused', 'The answer is clear: too many requests, nothing was charged.', RED],
      ['Retry', 'Nothing happened, so trying again is safe. The shop waits a little longer each time.', INK],
      ['Paid', 'A later attempt goes through.', BLUE]], tally: ['Until accepted', 'Once', 'Order ships, a bit late'] },
    { name: 'The same click arrives twice', steps: [
      ['Saved', 'The first click creates the order.', GREY],
      ['Seen', 'The second click carries the same order number, so it is recognised.', INK],
      ['Paid', 'Both clicks get the same answer.', BLUE]], tally: ['Once', 'Once', 'One order, not two'] },
  ];
  $('days').innerHTML = DAYS.map((d, i) => `<button type="button" data-i="${i}">${d.name}</button>`).join('');
  const showDay = n => {
    [...$('days').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    $('steps').innerHTML = DAYS[n].steps.map(([s, t, c], i) => `<li style="--c:${c};animation-delay:${i * .22}s"><b>${s}</b><span>${t}</span></li>`).join('');
    $('tally').innerHTML = ['Charge requested', 'Customer charged', 'Result'].map((k, i) => `<div><dt>${k}</dt><dd>${DAYS[n].tally[i]}</dd></div>`).join('');
  };
  $('days').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showDay(+b.dataset.i); });
  showDay(1);

  /* ── Copy email, jump menu ───────────────────── */
  const EMAIL = $('copyEmail').dataset.email;
  let toastTimer;
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); }
    catch { location.href = 'mailto:' + EMAIL; return; }
    $('toast').textContent = 'Email address copied';
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 1800);
  };
  $('copyEmail').addEventListener('click', copyEmail);

  const go = id => () => $(id).scrollIntoView();
  const open = url => () => window.open(url, '_blank', 'noopener');
  const COMMANDS = [
    ['Integration studio', go('work')], ['How I design backends', go('systems')],
    ['Sync pipeline', go('sync')], ['Pepper', go('open-source')], ['Smaller projects', go('more')], ['Experience', go('experience')], ['Contact', go('contact')],
    ['Copy email address', copyEmail],
    ['Open résumé', open('https://drive.google.com/file/d/12HjAHrzkFlN9edmkt3uvvyck_C3hQrsW/view')],
    ['Open Pepper', open('https://diwakar-gupta.github.io/pepper/')],
    ['Play Chess', open('https://diwakar-gupta.github.io/Chess/')],
    ['Play Ludo', open('https://diwakar-gupta.github.io/ludo/')],
    ['GitHub', open('https://github.com/Diwakar-Gupta')],
    ['LinkedIn', open('https://linkedin.com/in/diwakargupta0/')],
  ];
  const dlg = $('palette'), input = $('palInput'), list = $('palList');
  let shown = COMMANDS, at = 0;
  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = COMMANDS.filter(c => c[0].toLowerCase().includes(q));
    list.innerHTML = shown.map((c, i) => `<li role="option" id="opt${i}" data-i="${i}" aria-selected="${i === at}">${c[0]}</li>`).join('') || '<li>Nothing matches</li>';
    if (shown.length) input.setAttribute('aria-activedescendant', 'opt' + at); else input.removeAttribute('aria-activedescendant');
    list.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  };
  const run = i => { const c = shown[i]; if (c) { dlg.close(); c[1](); } };
  const openMenu = () => { input.value = ''; at = 0; render(); dlg.showModal(); input.focus(); };
  $('paletteBtn').addEventListener('click', openMenu);
  input.addEventListener('input', () => { at = 0; render(); });
  input.addEventListener('keydown', e => {
    const n = shown.length || 1, step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); at = (at + step + n) % n; render(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(at); }
  });
  list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) run(+li.dataset.i); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  addEventListener('keydown', e => {
    if (dlg.open || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    if (e.key === '/' || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openMenu(); }
  });

  /* ── Particle field ──────────────────────────────
     One set of points, one target position per scene. Scrolling blends the
     points from one scene's shape to the next on the GPU. Each point has two
     vec4s per shape:
       p = x, y, z, lift       d = dx, dy, dz, spin
       spin != 0: the point turns around the centre held in d.xyz
       spin == 0: the point travels along d.xyz, arcing by "lift"            */
  const canvas = $('field');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
  const startField = () => {
    const N = innerWidth < 700 ? 9000 : 18000, TAU = Math.PI * 2;
    const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
    const ball = r => { const u = rnd(-1, 1), a = rnd(TAU), s = Math.sqrt(1 - u * u); return [r * s * Math.cos(a), r * u, r * s * Math.sin(a)]; };
    const lattice = (r, n) => { // points on the lattice lines of a cube
      const g = () => (Math.round(rnd(0, n)) / n * 2 - 1) * r, v = [g(), g(), g()];
      v[Math.floor(rnd(3))] = rnd(-r, r);
      const face = Math.floor(rnd(3)); if (rnd() < .8) v[face] = Math.random() < .5 ? -r : r;
      return v;
    };
    const ring = (R, r, flat) => { const a = rnd(TAU), b = rnd(TAU), k = R + r * Math.cos(b); return flat ? [k * Math.cos(a), r * Math.sin(b), k * Math.sin(a)] : [k * Math.cos(a), k * Math.sin(a), r * Math.sin(b)]; };
    const octa = r => { const v = [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], s = Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]); return v.map(k => k / s * r); };
    const at = (v, c, spin) => [v[0] + c[0], v[1] + c[1], v[2] + c[2], 0, c[0], c[1], c[2], spin];
    const travel = (a, b, lift, fuzz) => { const j = () => rnd(-fuzz, fuzz), o = [j(), j(), j()]; return [a[0] + o[0], a[1] + o[1], a[2] + o[2], lift, b[0] - a[0], b[1] - a[1], b[2] - a[2], 0]; };

    const PAWN = [[-1, 0], [-1, .64], [-.86, .64], [-.78, .48], [-.62, .44], [-.25, .23], [.2, .17], [.28, .36], [.36, .36], [.42, .18]];
    const shapes = tall => {
      const cx = tall ? .52 : 1.95, cy = tall ? 0 : -.05, R = tall ? .36 : .56;
      const sat = [[-.92, .62, 0], [.92, .62, 0], [.92, -.62, 0], [-.92, -.62, 0]];
      const rows = [.66, .22, -.22, -.66], swap = [2, 0, 3, 1];
      return {
        talk: () => {
          const k = rnd();
          if (k < .4) return at(lattice(R * .86, 6), [-cx, cy, 0], .22);
          if (k < .74) return at(ball(R * (Math.random() < .8 ? 1 : .6)), [cx, cy, 0], -.3);
          const back = Math.random() < .4, a = [-cx, cy + R * .7, 0], b = [cx, cy + R * .7, 0];
          return travel(back ? b : a, back ? a : b, (tall ? .5 : .62) + (back ? .16 : 0), .035);
        },
        mapping: () => {
          const i = Math.floor(rnd(4));
          if (rnd() < .26) return travel([-.42, rows[i], 0], [.42, rows[swap[i]], 0], 0, .022);
          const side = Math.random() < .5 ? -1 : 1, w = .36, h = .13, edge = Math.random() < .62;
          let x = rnd(-w, w), y = rnd(-h, h);
          if (edge) { if (Math.random() < .74) y = Math.sign(y) * h; else x = Math.sign(x) * w; }
          return [side * .8 + x, rows[i] + y, rnd(-.05, .05), 0, 0, 0, 0, 0];
        },
        hub: () => {
          const k = rnd(), i = Math.floor(rnd(4)), c = sat[i];
          if (k < .3) return at(ball(.4), [0, 0, 0], .3);
          if (k < .74) return at([lattice(.2, 3), ring(.22, .05, true), octa(.32), ball(.24)][i], c, i % 2 ? .6 : -.6);
          const n = [c[0] * .3, c[1] * .3, 0], f = [c[0] * .78, c[1] * .74, 0];
          return Math.random() < .5 ? travel(n, f, .05, .018) : travel(f, n, -.05, .018);
        },
        funnel: () => {
          if (rnd() < .13) return travel([0, -.35, 0], [0, -1.25, 0], 0, .022);
          const y = Math.pow(rnd(), .75) * 1.45 - .4, r = .06 + Math.pow((y + .4) / 1.45, 1.9) * 1.1 + rnd(-.02, .02) * (1 + y * 2), a = rnd(TAU);
          return [r * Math.cos(a), y + rnd(-.02, .02), r * Math.sin(a), 0, 0, y, 0, .35 + .5 / (r + .35)];
        },
        pepper: () => {
          const a = rnd(TAU);
          let u, r, px, py;
          if (rnd() < .1) { u = rnd(); r = u < .22 ? .24 * (1 - u * 2.6) : .055; px = -.38 - u * u * .22; py = .74 + u * .42; }
          else {
            u = 1 - Math.sqrt(rnd()); // more points where the body is wide
            r = .34 * Math.pow(1 - u, .62) * Math.min(1, .55 + u * 5);
            px = -.38 + Math.pow(u, 1.7) * 1.05; py = .78 - 1.75 * u + .28 * u * u;
          }
          return [px + r * Math.cos(a), py + r * .12 * Math.cos(a), r * Math.sin(a), 0, 0, 0, 0, .28];
        },
        pawn: () => {
          if (rnd() < .3) { const b = ball(.33); return [b[0], b[1] + .68, b[2], 0, 0, 0, 0, .3]; }
          let i, k; do { i = 1 + Math.floor(rnd(PAWN.length - 1)); k = rnd(); } while (rnd(.4) > (PAWN[i][1] + PAWN[i - 1][1]) / 2 * Math.hypot(PAWN[i][0] - PAWN[i - 1][0], PAWN[i][1] - PAWN[i - 1][1]) * 2);
          const y = PAWN[i - 1][0] + (PAWN[i][0] - PAWN[i - 1][0]) * k, r = PAWN[i - 1][1] + (PAWN[i][1] - PAWN[i - 1][1]) * k, a = rnd(TAU);
          return [r * Math.cos(a), y, r * Math.sin(a), 0, 0, 0, 0, .3];
        },
        wave: () => [rnd(-4, 4), -.95, rnd(-3, 1.6), .16, 0, 0, 0, 0],
        links: () => { const one = Math.random() < .5, v = ring(.62, .12, !one); return [v[0] + (one ? -.36 : .36), v[1], v[2], 0, 0, 0, 0, .35]; },
      };
    };
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    // two colours per scene, and the direction in which one becomes the other
    const LOOK = {
      talk: ['#9b8cff', '#ff8a6b', [.4, 0, 0, .5]], mapping: ['#ff8a6b', '#7fe0c3', [.7, 0, 0, .5]],
      hub: ['#9b8cff', '#8fd8ff', [.5, .5, 0, .5]], funnel: ['#fff0d6', '#ff7a5c', [0, .8, 0, .25]],
      pepper: ['#ff4a3d', '#6fe08a', [0, 9, 0, -6.6]], pawn: ['#cfc8ff', '#ffffff', [0, .5, .5, .5]],
      wave: ['#6d5cf0', '#ff8a6b', [.25, 1.5, 0, 1.7]], links: ['#9b8cff', '#ff8a6b', [.8, 0, 0, .5]],
    };
    for (const k in LOOK) LOOK[k] = { a: rgb(LOOK[k][0]), b: rgb(LOOK[k][1]), axis: LOOK[k][2] };

    const VS = `
      attribute vec4 p0,d0,p1,d1; attribute vec3 r;
      uniform float t,m,aspect,dpr,alpha,scale; uniform vec2 off,mouse,tilt; uniform vec3 a0,b0,a1,b1; uniform vec4 x0,x1;
      varying vec4 col;
      vec3 place(vec4 p, vec4 d){
        if(d.w!=0.){ vec3 q=p.xyz-d.xyz; float a=t*d.w, c=cos(a), s=sin(a); return d.xyz+vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s); }
        if(dot(d.xyz,d.xyz)>0.){ float u=fract(r.x+t*.05*(.7+r.y*.6)); return p.xyz+vec3(d.x*u,d.y*smoothstep(0.,1.,u)+p.w*sin(3.14159*u),d.z*u); }
        return p.xyz+vec3(0.,p.w*(sin(p.x*2.+t*.7)+sin(p.z*2.6-t*.5+p.x)),0.);
      }
      void main(){
        float k=smoothstep(r.y*.45,r.y*.45+.55,m);
        vec3 A=place(p0,d0), B=place(p1,d1), q=mix(A,B,k);
        float mid=k*(1.-k)*4.;
        q+=mid*.35*vec3(sin(r.x*40.+t),cos(r.y*40.+t*.8),sin(r.z*40.-t));
        q+=.008*vec3(sin(t+r.x*60.),cos(t*.9+r.z*60.),0.);
        vec3 c0=mix(a0,b0,clamp(dot(q,x0.xyz)+x0.w,0.,1.)), c1=mix(a1,b1,clamp(dot(q,x1.xyz)+x1.w,0.,1.));
        float cy=cos(tilt.x), sy=sin(tilt.x), cx=cos(tilt.y), sx=sin(tilt.y);
        q=vec3(q.x*cy+q.z*sy,q.y,q.z*cy-q.x*sy); q=vec3(q.x,q.y*cx-q.z*sx,q.z*cx+q.y*sx);
        float w=1./max(.4,3.6-q.z*scale);
        vec2 s=vec2(q.x/aspect,q.y)*2.6*scale*w+off;
        vec2 e=s-mouse; e.x*=aspect; s+=vec2(e.x/aspect,e.y)*.9*exp(-dot(e,e)*22.);
        gl_Position=vec4(s,0.,1.);
        gl_PointSize=dpr*(1.45+r.z*r.z*2.5)*w*3.6;
        col=vec4(mix(c0,c1,k),alpha*(.45+.55*r.z)*clamp(w*3.4-.25,.15,1.));
      }`;
    const FS = 'precision mediump float; varying vec4 col; void main(){ float d=length(gl_PointCoord-.5); float a=col.a*smoothstep(.5,.2,d); gl_FragColor=vec4(col.rgb*a,a*.35); }';
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return; }
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    const U = n => gl.getUniformLocation(prog, n), u = {};
    for (const n of ['t', 'm', 'aspect', 'dpr', 'alpha', 'scale', 'off', 'mouse', 'tilt', 'a0', 'b0', 'a1', 'b1', 'x0', 'x1']) u[n] = U(n);
    const A = {}; for (const n of ['p0', 'd0', 'p1', 'd1', 'r']) { A[n] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(A[n]); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const seeds = new Float32Array(N * 3).map(() => Math.random());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    gl.vertexAttribPointer(A.r, 3, gl.FLOAT, false, 0, 0);
    const buffers = {};
    const fill = tall => {
      const all = shapes(tall);
      for (const name in all) {
        const data = new Float32Array(N * 8);
        for (let i = 0; i < N; i++) data.set(all[name](), i * 8);
        buffers[name] = buffers[name] || gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      }
    };
    const use = (name, p, d) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
      gl.vertexAttribPointer(p, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(d, 4, gl.FLOAT, false, 32, 16);
    };

    const scenes = [...document.querySelectorAll('[data-shape]')].map(el => ({ el, shape: el.dataset.shape, x: +(el.dataset.x || 0), alpha: +(el.dataset.a || 1) }));
    let W = 0, H = 0, tall = null, dpr = 1;
    const measure = () => {
      W = innerWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, 1.75);
      canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
      const now = W / H < .9; if (now !== tall) { tall = now; fill(tall); }
      for (const s of scenes) { const b = s.el.getBoundingClientRect(); s.top = b.top + scrollY; }
    };
    const stage = s => { // where a scene's shape sits on screen
      const as = W / H, wide = s.shape === 'wave';
      if (wide) return { off: [0, 0], scale: 1, alpha: s.alpha * .8 };
      if (tall) return { off: [0, s.shape === 'talk' ? .46 : .44], scale: Math.min(.6, as * (s.shape === 'talk' ? 1.16 : .98)), alpha: s.alpha };
      if (s.shape === 'talk') return { off: [0, 0], scale: Math.min(1.12, as / 2.08), alpha: 1 };
      return { off: [s.x * .46, s.shape === 'links' ? .37 : -.03], scale: Math.min(s.shape === 'links' ? .62 : 1, as * .56), alpha: s.alpha };
    };
    const mouse = { x: 9, y: 9, tx: 9, ty: 9 }, tilt = { x: 0, y: 0 };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse.tx = e.clientX / W * 2 - 1; mouse.ty = 1 - e.clientY / H * 2; if (mouse.x > 5) { mouse.x = mouse.tx; mouse.y = mouse.ty; } }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { mouse.tx = mouse.x = 9; });

    const born = performance.now(); let queued = false;
    const frame = now => {
      queued = false;
      const eye = scrollY + H * .5, reach = H * .42;
      let i = 0; while (i < scenes.length - 1 && scenes[i + 1].top + reach <= eye) i++;
      const from = scenes[i], to = scenes[Math.min(i + 1, scenes.length - 1)];
      const m = from === to ? 0 : Math.min(1, Math.max(0, (eye - (to.top - reach)) / (reach * 2)));
      const t = calm ? 4 : (now - born) / 1000 + 4, ease = m * m * (3 - 2 * m);
      const a = stage(from), b = stage(to), mixn = (p, q) => p + (q - p) * ease;
      mouse.x += (mouse.tx - mouse.x) * .12; mouse.y += (mouse.ty - mouse.y) * .12;
      const live = mouse.x < 5 && !calm;
      tilt.x += ((live ? mouse.x * .22 : 0) - tilt.x) * .06; tilt.y += ((live ? -mouse.y * .12 : 0) + .16 - tilt.y) * .06;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      use(from.shape, A.p0, A.d0); use(to.shape, A.p1, A.d1);
      const f = LOOK[from.shape], g = LOOK[to.shape];
      gl.uniform1f(u.t, t); gl.uniform1f(u.m, from.shape === to.shape ? 0 : m); gl.uniform1f(u.aspect, W / H); gl.uniform1f(u.dpr, dpr);
      gl.uniform1f(u.alpha, mixn(a.alpha, b.alpha)); gl.uniform1f(u.scale, mixn(a.scale, b.scale));
      gl.uniform2f(u.off, mixn(a.off[0], b.off[0]), mixn(a.off[1], b.off[1]));
      gl.uniform2f(u.mouse, live ? mouse.x : 9, mouse.y); gl.uniform2f(u.tilt, tilt.x, tilt.y);
      gl.uniform3fv(u.a0, f.a); gl.uniform3fv(u.b0, f.b); gl.uniform3fv(u.a1, g.a); gl.uniform3fv(u.b1, g.b);
      gl.uniform4fv(u.x0, f.axis); gl.uniform4fv(u.x1, g.axis);
      gl.drawArrays(gl.POINTS, 0, N);
      if (!calm && !document.hidden) next();
    };
    const next = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
    measure(); next();
    new ResizeObserver(() => { measure(); next(); }).observe(document.body);
    addEventListener('resize', () => { measure(); next(); });
    addEventListener('scroll', next, { passive: true });
    document.addEventListener('visibilitychange', next);
    canvas.addEventListener('webglcontextlost', () => { canvas.hidden = true; });
  };
  if (gl) startField();
}
