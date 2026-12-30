{
const $ = id => document.getElementById(id), fmt = n => n.toLocaleString('en-US');
const CATS = ['Dance','Theater','Comics','Music','Art','Games','Design','Film & Video','Publishing','Photography','Fashion','Food','Crafts','Journalism','Technology'];
const GOALS = ['Under $1K','$1K to $5K','$5K to $10K','$10K to $50K','$50K and over'];
const LENGTHS = ['Up to 15 days','16 to 29 days','30 to 31 days','32 to 45 days','46 to 59 days','60 days or more'];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const N = CAMPAIGNS.n;
let cat, out, top1, month, goal, raised, gb, db, us, rnd;

/* ---------- plain page parts ---------- */
$('adv').innerHTML = [
  ['Ask for what you need, not more', 'A lower goal is the clearest pattern in the data.', 55, 'Goal under $1K', 13, 'Goal of $50K and over'],
  ['Keep it under 30 days', 'Campaigns of 16 to 29 days did best. Giving it 60 days or more did worst.', 53, '16 to 29 days', 21, '60 days or more'],
  ['Get to 20% early', 'Line up your first backers before launch. No campaign below 20% was ever funded.', 82, 'Reached 20% of goal', 0, 'Never reached 20%'],
].map(a => `<div><div class="two"><div><i style="--v:${a[2] * .75}%"></i>${a[2]}%<small>${a[3]}</small></div><div class="b"><i style="--v:${Math.max(a[4] * .75, .8)}%"></i>${a[4]}%<small>${a[5]}</small></div></div><h3>${a[0]}</h3><p>${a[1]}</p></div>`).join('');

const Q = [
 ['Goal size', `SELECT
    CASE
        WHEN goal_usd <  1000 THEN '1. Under $1K'
        WHEN goal_usd <  5000 THEN '2. $1K to $5K'
        WHEN goal_usd < 10000 THEN '3. $5K to $10K'
        WHEN goal_usd < 50000 THEN '4. $10K to $50K'
        ELSE                       '5. $50K and over'
    END                                   AS goal_range,
    COUNT(*)                              AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)    AS success_pct
FROM v_campaigns
GROUP BY goal_range
ORDER BY goal_range;`, ['Goal','Campaigns','Funded'], [['Under $1K','46,288','54.89%'],['$1K to $5K','111,334','46.24%'],['$5K to $10K','68,834','38.33%'],['$10K to $50K','104,755','30.92%'],['$50K and over','34,681','13.43%']]],
 ['Year on year', `WITH yearly AS (
    SELECT
        YEAR(launched_on)                     AS launch_year,
        COUNT(*)                              AS campaigns,
        ROUND(AVG(is_successful) * 100, 2)    AS success_pct
    FROM v_campaigns
    GROUP BY YEAR(launched_on)
)
SELECT
    launch_year,
    campaigns,
    ROUND((campaigns / LAG(campaigns)
        OVER (ORDER BY launch_year) - 1) * 100, 1) AS growth_pct,
    success_pct
FROM yearly
ORDER BY launch_year;`, ['Year','Campaigns','Growth','Funded'], [['2010','9,186','','43.05%'],['2011','22,968','150.0%','45.56%'],['2012','35,884','56.2%','43.16%'],['2013','39,842','11.0%','44.05%'],['2014','58,814','47.6%','32.79%'],['2015','59,346','0.9%','31.54%'],['2016','46,809','-21.1%','35.55%'],['2017','48,112','2.8%','39.28%'],['2018','40,772','-15.3%','45.80%']]],
 ['Top 1%', `WITH ranked AS (
    SELECT
        raised_usd,
        ROW_NUMBER() OVER (ORDER BY raised_usd DESC) AS rn,
        COUNT(*)     OVER ()                         AS total
    FROM v_campaigns
)
SELECT
    ROUND(SUM(CASE WHEN rn <= total * 0.01
        THEN raised_usd END) * 100 / SUM(raised_usd), 1) AS top_1_pct_share,
    ROUND(SUM(CASE WHEN rn <= total * 0.10
        THEN raised_usd END) * 100 / SUM(raised_usd), 1) AS top_10_pct_share
FROM ranked;`, ['Campaigns','Share of all money'], [['Top 1%','47.3%'],['Top 10%','82.0%']]],
 ['20% mark', `SELECT
    CASE WHEN raised_usd >= goal_usd * 0.2
         THEN 'Reached 20% of goal'
         ELSE 'Never reached 20%' END     AS momentum,
    COUNT(*)                              AS campaigns,
    ROUND(AVG(is_successful) * 100, 2)    AS success_pct
FROM v_campaigns
WHERE state IN ('successful', 'failed')
GROUP BY momentum
ORDER BY success_pct DESC;`, ['Finished campaigns','Campaigns','Funded'], [['Reached 20% of goal','171,762','81.69%'],['Never reached 20%','156,790','0.00%']]],
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paint = s => esc(s).replace(/('[^']*')|\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|OVER|WITH|AS|CASE|WHEN|THEN|ELSE|END|DESC|IN|AVG|SUM|COUNT|ROUND|LAG|ROW_NUMBER|YEAR)\b/g, (m, a) => `<span class="${a ? 'st' : 'kw'}">${m}</span>`);
let cur = 0;
const showQ = i => { cur = i; $('q').innerHTML = paint(Q[i][1]); $('copy').textContent = 'Copy query';
  $('res').innerHTML = `<thead><tr>${Q[i][2].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${Q[i][3].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
$('tabs').innerHTML = Q.map((q, i) => `<button type="button" data-i="${i}">${q[0]}</button>`).join('');
$('tabs').onclick = e => e.target.dataset.i && showQ(+e.target.dataset.i); showQ(0);
$('copy').onclick = () => navigator.clipboard.writeText(Q[cur][1]).then(() => $('copy').textContent = 'Copied', () => $('copy').textContent = 'Select the text to copy');
const opts = (id, all, a) => $(id).innerHTML = `<option value="">${all}` + a.map((x, i) => `<option value="${i}">${esc(x)}`).join('');
opts('fc', 'Any category', CATS); opts('fg', 'Any goal', GOALS); opts('fd', 'Any length', LENGTHS);

function odds() {
  const v = ['fc','fg','fd','fu'].map(k => $(k).value === '' ? -1 : +$(k).value); let n = 0, w = 0;
  for (let i = 0; i < N; i++) if ((v[0] < 0 || cat[i] === v[0]) && (v[1] < 0 || gb[i] === v[1]) && (v[2] < 0 || db[i] === v[2]) && (v[3] < 0 || us[i] === v[3])) { n++; if (!out[i]) w++; }
  const p = n ? w / n * 100 : 0;
  $('pct').textContent = n ? Math.round(p) + '%' : '0'; $('bar').firstChild.style.width = p + '%';
  $('say').textContent = n ? `${fmt(w)} of ${fmt(n)} ${n === 1 ? 'campaign was' : 'campaigns were'} funded.${n < 100 ? ' That is a small group, so treat it with care.' : ''}` : 'No campaigns match. Try a wider choice.';
}

/* ---------- layouts: each returns target positions in CSS pixels plus labels ---------- */
const stage = $('stage'), lab = $('lab'), gl = $('gl').getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let W, H, box;
const size = () => { W = stage.clientWidth; H = stage.clientHeight; box = W > 820 ? { x: W * .43, y: H * .09, w: W * .52, h: H * .8 } : { x: 18, y: 26, w: W - 36, h: H * .47 }; };
const fill = (P, ids, x, y, w, h) => { // pack points evenly into a rectangle, from the bottom up
  const n = ids.length; if (!n || w <= 0 || h <= 0) return; const cols = Math.max(1, Math.round(Math.sqrt(n * w / h))), rows = Math.ceil(n / cols), sx = w / cols, sy = h / rows;
  for (let k = 0; k < n; k++) { const i = ids[k]; P[i * 2] = x + (k % cols + .5 + (rnd[i] - .5) * .9) * sx; P[i * 2 + 1] = y + h - ((k / cols | 0) + .5 + (rnd[(i * 7) % N] - .5) * .9) * sy; } };
const groups = (n, f) => { const g = Array.from({ length: n }, () => []); for (let i = 0; i < N; i++) g[f(i)].push(i); return g; };
const byOut = ids => { const a = [[], [], []]; for (const i of ids) a[out[i]].push(i); return a; };
const L = (x, y, html, c = '', t = 'translate(-50%,0)') => `<span class="${c}" style="left:${x}px;top:${y}px;transform:${t}">${html}</span>`;
const line = (x1, y1, x2, y2) => `<i style="left:${x1}px;top:${y1}px;width:${Math.hypot(x2 - x1, y2 - y1)}px;transform:rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)"></i>`;

const scenes = [
  P => { // spiral galaxy: funded campaigns are the core, failed ones the arms
    const cx = W > 820 ? W * .7 : W / 2, cy = W > 820 ? H * .5 : H * .23, R = W > 820 ? Math.min(W * .31, H * .62) : W * .5;
    for (let i = 0; i < N; i++) { const u = rnd[(i * 11 + 1) % N], v = rnd[(i * 7 + 3) % N], q = rnd[(i * 13 + 5) % N], z = rnd[(i * 17 + 9) % N]; let r, a = v * 6.2831853;
      if (!out[i]) { r = .56 * Math.pow(u, .8) * (.86 + .28 * q); a += .3 * Math.sin(2 * (a - 4.4 * Math.log(r + .15))); }
      else { r = .34 + .5 * Math.pow(u, .75) + .26 * (q + z - 1) * u + (z > .95 ? (z - .95) * 7 * q : 0); a += .46 * Math.sin(2 * (a - 4.4 * Math.log(r + .15))); }
      P[i * 2] = cx + r * R * Math.cos(a); P[i * 2 + 1] = cy + r * R * Math.sin(a); }
    return { html: '', spin: [cx, cy] }; },
  P => { const g = byOut(Array(N).keys()), m = g[1].length, w = box.w / 3, names = ['Funded', 'Failed', 'Canceled, live, removed'], b = box.y + box.h - 24; let html = '';
    g.forEach((ids, k) => { const h = (box.h - 80) * ids.length / m, x = box.x + w * k; fill(P, ids, x + w * .07, b - h, w * .86, h); html += L(x + w / 2, b - h - 44, `<b>${fmt(ids.length)}</b>`) + L(x + w / 2, b + 8, W > 820 ? names[k] : ['Funded','Failed','Other'][k]); }); return { html }; },
  P => { const g = groups(5, i => gb[i]), top = box.y + 30, h = box.h - 80, gap = 8; let x = box.x, html = '';
    g.forEach((ids, k) => { const w = (box.w - gap * 4) * ids.length / N, [a, b, c] = byOut(ids), f = a.length / ids.length; fill(P, a, x, top + h * (1 - f), w, h * f); fill(P, b.concat(c), x, top, w, h * (1 - f));
      html += L(x + w / 2, top + h * (1 - f) - 28, `<b>${Math.round(f * 100)}%</b>`) + L(x + w / 2, top + h + 8 + (W <= 820 && k % 2 ? 15 : 0), W > 1100 ? GOALS[k] : ['<$1K','$1-5K','$5-10K','$10-50K','$50K+'][k]); x += w + gap; }); return { html }; },
  P => { const g = groups(15, i => cat[i]), lw = W > 820 ? 118 : 92, rh = box.h / 15; let html = '';
    g.forEach((ids, k) => { const y = box.y + rh * k, [a, b, c] = byOut(ids), f = a.length / ids.length, w = box.w - lw - 10; fill(P, a, box.x + lw, y + rh * .1, w * f, rh * .8); fill(P, b.concat(c), box.x + lw + w * f + 3, y + rh * .1, w * (1 - f), rh * .8);
      html += L(box.x + lw - 8, y + rh / 2, CATS[k], '', 'translate(-100%,-50%)') + L(box.x + lw + w * f - 6, y + rh / 2, `<strong>${Math.round(f * 100)}%</strong>`, '', 'translate(-100%,-50%)'); }); return { html }; },
  P => { const x0 = box.x + 44, w = box.w - 50, b = box.y + box.h - 40, h = box.h - 60, X = v => x0 + w * (v - 1) / 6, Y = v => b - h * v / 7.6; // log10 scales
    for (let i = 0; i < N; i++) { const j = 8 / 255, g = (goal[i] + rnd[i] - .5) * j, r = raised[i] ? (raised[i] + rnd[(i * 7) % N] - .5) * j : rnd[(i * 7) % N] * .16; P[i * 2] = X(Math.min(7.4, Math.max(.8, g))); P[i * 2 + 1] = Y(r); }
    const t = ['$1','$10','$100','$1K','$10K','$100K','$1M','$10M']; let html = line(X(1), Y(1), X(7), Y(7));
    for (let k = 0; k < 8; k++) { if (k && (W > 820 || k % 2)) html += L(X(k), b + 14, t[k], 'ax'); html += L(x0 - 10, Y(k), t[k], 'ax', 'translate(-100%,-50%)'); }
    html += L(x0 + w / 2, b + 34, 'Goal', 'ax') + L(x0 - 40, box.y - 18, 'Money raised', 'ax', 'none') + L(X(5.7), Y(7.31), 'Pebble Time', '', 'translate(-100%,-160%)') + L(X(4), Y(6.94), 'Exploding Kittens', '', 'translate(-50%,-130%)'); return { html }; },
  P => { const g = groups(121, i => month[i]); let m = 0; g.forEach(a => m = Math.max(m, a.length)); const w = box.w / 121, b = box.y + box.h - 30, h = box.h - 50; let html = '';
    g.forEach((ids, k) => { const [a, c, d] = byOut(ids), u = h / m, x = box.x + w * k; fill(P, a, x, b - u * a.length, w * .86, u * a.length); fill(P, c.concat(d), x, b - u * ids.length, w * .86, u * (c.length + d.length)); });
    for (let y = 0; y < 10; y++) if (W > 820 || y % 2) html += L(box.x + w * (y * 12 + 6), b + 8, 2009 + y, 'ax');
    const pk = g.findIndex(a => a.length === m); html += L(box.x + w * pk, b - h - 30, `<b>${fmt(m)} in July 2014</b>`); return { html, pk }; },
  P => { const a = [], c = []; for (let i = 0; i < N; i++) (top1[i] ? a : c).push(i); c.sort((p, q) => out[p] - out[q]); a.sort((p, q) => rnd[p] - rnd[q]); const h = box.h - 60, w = box.w - 14, f = .473, y = box.y + 30;
    fill(P, a, box.x, y, w * f, h); fill(P, c, box.x + w * f + 14, y, w * (1 - f), h);
    return { html: L(box.x + w * f / 2, y + h + 8, `<b>47%</b>Top 1%`) + L(box.x + w * f + 14 + w * (1 - f) / 2, y + h + 8, `<b>53%</b>Everyone else`), big: 1 }; },
];

/* ---------- WebGL: move every point between two layouts on the GPU ---------- */
let prog, U = {}, bufA, bufB, A, B, t = 1, t0 = 0, now = -1, spin = 0, meta = {}, prev = {}, live = true, fps = 0;
function start() {
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `attribute vec2 a,b;attribute vec3 m;uniform vec2 res;uniform vec3 sa,sb;uniform float t,dpr,big;varying vec4 c;varying float rd;
    vec2 rot(vec2 p,vec3 s){if(s.x<0.)return p;p-=s.xy;p=vec2(p.x*cos(s.z)-p.y*sin(s.z),p.x*sin(s.z)+p.y*cos(s.z));p.y*=.52;return s.xy+vec2(p.x*.94+p.y*.34,p.y*.94-p.x*.34);}
    void main(){float k=clamp(t*1.7-m.y*.7,0.,1.);k=k*k*(3.-2.*k);vec2 p=rot(a,sa),q=rot(b,sb),d=q-p;vec2 v=mix(p,q,k)+vec2(-d.y,d.x)*sin(k*3.14159)*(m.y-.5)*.35;
    gl_Position=vec4(v/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=dpr*(1.35+m.z*big*3.2);
    c=m.x<.5?vec4(1.,.48,.35,.9):m.x<1.5?vec4(.5,.46,.92,.62):vec4(.5,.42,.62,.5);c.a*=.6+.4*m.y+m.z*big*.3;if(sb.x>=0.){float g=smoothstep(.985,1.,m.y);gl_PointSize+=dpr*g*1.6*t;c.rgb+=g*.5*t;}rd=m.z*big;}`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec4 c;varying float rd;uniform float bright;void main(){if(rd>.5&&length(gl_PointCoord-.5)>.5)discard;float a=min(1.,c.a*bright);gl_FragColor=vec4(c.rgb*a,a);}`));
  gl.linkProgram(prog); gl.useProgram(prog);
  for (const u of ['res','sa','sb','t','dpr','big','bright']) U[u] = gl.getUniformLocation(prog, u);
  const M = new Float32Array(N * 3); for (let i = 0; i < N; i++) { M[i * 3] = out[i]; M[i * 3 + 1] = rnd[i]; M[i * 3 + 2] = top1[i]; }
  const buf = (name, n, data) => { const b = gl.createBuffer(), l = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); return b; };
  A = new Float32Array(N * 2); B = new Float32Array(N * 2); bufA = buf('a', 2, A); bufB = buf('b', 2, B); buf('m', 3, M);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(22 / 255, 10 / 255, 31 / 255, 1);
}
const up = () => { gl.bindBuffer(gl.ARRAY_BUFFER, bufA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A); gl.bindBuffer(gl.ARRAY_BUFFER, bufB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B); };
function go(s, jump) {
  if (s === now && !jump) return; const T = A; A = B; B = T; prev = meta; meta = scenes[s](B) || {}; now = s; if (jump || calm) A.set(B), prev = meta; up();
  t = jump || calm ? 1 : 0; t0 = performance.now(); lab.style.opacity = 0; clearTimeout(go.k); go.k = setTimeout(() => { lab.innerHTML = meta.html; lab.style.opacity = 1; }, jump || calm ? 0 : 1100);
}
function resize() { size(); const d = Math.min(devicePixelRatio || 1, 2), c = $('gl'); c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.res, W, H); gl.uniform1f(U.dpr, d); if (now >= 0) go(now, true); }
function frame(ms) {
  requestAnimationFrame(frame); if (!live) return;
  const steps = $('steps').children, mid = innerHeight * (W > 820 ? .62 : .8); let s = 0; for (let i = 0; i < steps.length; i++) if (steps[i].getBoundingClientRect().top < mid) s = i; go(s);
  t = Math.min(1, (ms - t0) / 1900); if (calm) t = 1; if (!calm) spin = ms * .00003;
  const S = m => m.spin ? [...m.spin, spin - .4] : [-1, -1, 0]; gl.uniform3f(U.sa, ...S(prev)); gl.uniform3f(U.sb, ...S(meta)); gl.uniform1f(U.t, t);
  const e = t * t * (3 - 2 * t); gl.uniform1f(U.big, (prev.big || 0) * (1 - e) + (meta.big || 0) * e); gl.uniform1f(U.bright, W > 820 ? 1 : .62);
  gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
}

(async () => {
  const bin = Uint8Array.from(atob(CAMPAIGNS.data), c => c.charCodeAt(0));
  const u = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const col = k => u.subarray(N * k, N * (k + 1)), z = col(0), f = col(4);
  cat = z.map(v => v & 15); out = z.map(v => v >> 4 & 3); top1 = z.map(v => v >> 6 & 1); month = col(1); goal = col(2); raised = col(3); gb = f.map(v => v & 7); db = f.map(v => v >> 3 & 7); us = f.map(v => v >> 6 & 1);
  let r = 7; rnd = new Float32Array(N).map(() => (r = (r * 16807) % 2147483647) / 2147483647);
  for (const k of ['fc','fg','fd','fu']) $(k).onchange = odds; odds();
  if (!gl) { $('load').textContent = 'The moving points need WebGL, which this browser has turned off. The findings are all in the text.'; return; }
  start(); resize(); new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(e => live = e[0].isIntersecting).observe($('story')); $('load').remove(); requestAnimationFrame(frame);
})().catch(e => { $('load').textContent = 'The moving points could not start here. The findings are all in the text.'; console.error(e); });
}
