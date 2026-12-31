{
const $ = id => document.getElementById(id), fmt = n => Math.round(n).toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const DATA = SALES, N = DATA.n, BG = [10 / 255, 10 / 255, 12 / 255], LAND = [.50, .50, .54], COL = [[.95, .95, .92], [1, .36, .16], [.50, .53, .60], [.42, .43, .48]];
let day, sales, profit, units, city, meth, reg, prod, first, sc, ord;
const DAYS = 731, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const unpack = b => { let p = 0; const t = (T, n) => { const o = new T(b.slice(p, p + n * T.BYTES_PER_ELEMENT)); p += n * T.BYTES_PER_ELEMENT; return o; };
  day = t(Uint16Array, N); sales = t(Uint32Array, N); profit = t(Uint32Array, N); units = t(Uint16Array, N); city = t(Uint8Array, N); meth = t(Uint8Array, N); reg = t(Uint8Array, N); prod = t(Uint8Array, N);
  const F = new Set(DATA.first); first = city.map(c => +F.has(DATA.cities[c][1])); sc = new Float32Array(N); const n = {}; for (let i = 0; i < N; i++) sc[i] = n[city[i]] = (n[city[i]] || 0) + 1; };
const y21 = i => day[i] > 365, sum = (ids, v) => { let t = 0; for (const i of ids) t += v[i]; return t; }, mil = v => '$' + (v / 1e6 >= 100 ? Math.round(v / 1e6) : (v / 1e6).toFixed(1)) + 'M', quarter = i => { const d = y21(i) ? day[i] - 366 : day[i], y = +y21(i), m = new Date(Date.UTC(2020 + y, 0, 1 + d)).getUTCMonth(); return y * 4 + (m / 3 | 0); };
const ADVICE = [
  ['Read growth state by state', 'The total grew four times, but most of it is new ground. Track the states you already had on their own.', 81, 'Of 2021 sales came from new states', 19, 'Came from the first nine'],
  ['Give online more room', 'Online went from almost nothing to a third of sales, and it keeps the most of every dollar.', 39, 'Kept as profit, online', 36, 'Kept as profit, in stores'],
  ['Find out why the West keeps less', 'The West is the biggest region with the highest prices, yet it has the lowest margin.', 42, 'Kept as profit, South', 33, 'Kept as profit, West'],
];

/* a lowest margin for every state, replayed */
function replay() {
  const floor = +$('cap').value / 100, ns = DATA.states.length, s = new Float64Array(ns), p = new Float64Array(ns), r = [], rs = [0, 0, 0, 0, 0], was = [0, 0, 0, 0, 0], to = [0, 0, 0, 0, 0];
  for (let i = 0; i < N; i++) { const k = DATA.cities[city[i]][1]; s[k] += sales[i]; p[k] += profit[i]; r[k] = reg[i]; }
  let extra = 0, low = 0; for (let k = 0; k < ns; k++) { const add = Math.max(0, s[k] * floor - p[k]); if (add > 0) low++; extra += add; rs[r[k]] += s[k]; was[r[k]] += p[k]; to[r[k]] += p[k] + add; }
  $('capv').textContent = $('cap').value + '%'; $('cap').setAttribute('aria-valuetext', $('capv').textContent);
  $('pct').textContent = '+$' + (extra / 1e6).toFixed(1) + 'M'; $('say').textContent = `more profit over the two years, on top of $332M. ${low} of 50 states are below this margin today.`;
  $('modes').innerHTML || ($('modes').innerHTML = '<p class="cap2">Share of sales kept as profit</p>' + DATA.regions.map(m => `<div class="m"><span>${m}</span><div><i></i><u></u></div><b></b></div>`).join(''));
  [...$('modes').querySelectorAll('.m')].forEach((e, k) => { const v = to[k] / rs[k] * 100; e.querySelector('i').style.width = v / 50 * 100 + '%'; e.querySelector('u').style.left = was[k] / rs[k] * 200 + '%'; e.querySelector('b').textContent = v.toFixed(1) + '%'; });
}
const QUERIES = [
 {
  "tab": "New states",
  "sql": "SELECT\n    IF(is_first_state, 'First 9 states', '41 new states') AS state_group,\n    ROUND(SUM(IF(sales_year = 2020, sales, 0)) / 1000000, 1) AS sales_2020_million,\n    ROUND(SUM(IF(sales_year = 2021, sales, 0)) / 1000000, 1) AS sales_2021_million,\n    ROUND(SUM(IF(sales_year = 2021, sales, 0)) * 100\n        / SUM(SUM(IF(sales_year = 2021, sales, 0))) OVER (), 1) AS share_of_2021_pct\nFROM v_sales\nGROUP BY is_first_state\nORDER BY is_first_state DESC;",
  "head": [
   "States",
   "2020 ($M)",
   "2021 ($M)",
   "Share of 2021"
  ],
  "rows": [
   [
    "First 9 states",
    "182.1",
    "133.9",
    "18.7%"
   ],
   [
    "41 new states",
    "0.0",
    "583.9",
    "81.3%"
   ]
  ]
 },
 {
  "tab": "Online",
  "sql": "SELECT\n    sales_quarter,\n    ROUND(SUM(sales) / 1000000, 1) AS sales_million,\n    ROUND(SUM(IF(sales_method = 'In-store', sales, 0)) * 100 / SUM(sales), 1) AS in_store_pct,\n    ROUND(SUM(IF(sales_method = 'Outlet', sales, 0)) * 100 / SUM(sales), 1) AS outlet_pct,\n    ROUND(SUM(IF(sales_method = 'Online', sales, 0)) * 100 / SUM(sales), 1) AS online_pct\nFROM v_sales\nGROUP BY sales_quarter\nORDER BY sales_quarter;",
  "head": [
   "Quarter",
   "In-store",
   "Outlet",
   "Online"
  ],
  "rows": [
   [
    "2020 Q1",
    "35.1%",
    "62.5%",
    "2.5%"
   ],
   [
    "2020 Q2",
    "72.4%",
    "25.1%",
    "2.5%"
   ],
   [
    "2020 Q3",
    "60.8%",
    "36.7%",
    "2.5%"
   ],
   [
    "2020 Q4",
    "24.3%",
    "73.2%",
    "2.5%"
   ],
   [
    "2021 Q1",
    "31.1%",
    "41.5%",
    "27.4%"
   ],
   [
    "2021 Q2",
    "36.7%",
    "31.6%",
    "31.7%"
   ],
   [
    "2021 Q3",
    "37.4%",
    "25.2%",
    "37.4%"
   ],
   [
    "2021 Q4",
    "39.7%",
    "23.5%",
    "36.8%"
   ]
  ]
 },
 {
  "tab": "Regions",
  "sql": "SELECT\n    region,\n    ROUND(SUM(sales) / 1000000, 1) AS sales_million,\n    ROUND(SUM(sales) * 100 / SUM(SUM(sales)) OVER (), 1) AS sales_share_pct,\n    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct,\n    ROUND(SUM(sales) / SUM(units_sold), 2) AS avg_price\nFROM v_sales\nGROUP BY region\nORDER BY SUM(sales) DESC;",
  "head": [
   "Region",
   "Sales ($M)",
   "Margin",
   "Price ($)"
  ],
  "rows": [
   [
    "West",
    "269.9",
    "33.2%",
    "55.66"
   ],
   [
    "Northeast",
    "186.3",
    "36.5%",
    "51.92"
   ],
   [
    "Southeast",
    "163.2",
    "37.1%",
    "53.74"
   ],
   [
    "South",
    "144.7",
    "42.3%",
    "44.34"
   ],
   [
    "Midwest",
    "135.8",
    "38.9%",
    "43.10"
   ]
  ]
 },
 {
  "tab": "35% floor",
  "sql": "WITH states AS (\n    SELECT state, SUM(sales) AS sales, SUM(profit) AS profit\n    FROM v_sales\n    GROUP BY state\n)\nSELECT\n    SUM(profit / sales < 0.35) AS states_below_35,\n    ROUND(SUM(profit) / 1000000, 1) AS profit_now_million,\n    ROUND(SUM(GREATEST(profit, sales * 0.35)) / 1000000, 1) AS profit_with_floor_million,\n    ROUND(SUM(GREATEST(profit, sales * 0.35) - profit) / 1000000, 1) AS extra_million\nFROM states;",
  "head": [
   "States below 35%",
   "Profit now ($M)",
   "With floor ($M)",
   "Extra ($M)"
  ],
  "rows": [
   [
    "11",
    "332.1",
    "340.0",
    "7.8"
   ]
  ]
 }
];

/* ---------- queries and advice ---------- */
$('adv').innerHTML = ADVICE.map(a => `<div><div class="two"><div class="b"><i style="--v:${a[2] * .75}%"></i>${a[2]}%<small>${a[3]}</small></div><div><i style="--v:${a[4] * .75}%"></i>${a[4]}%<small>${a[5]}</small></div></div><h3>${a[0]}</h3><p>${a[1]}</p></div>`).join('');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paint = s => esc(s).replace(/('[^']*')|\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|OVER|WITH|AS|CASE|WHEN|THEN|ELSE|END|DESC|IN|IF|AVG|SUM|MAX|COUNT|DISTINCT|GREATEST|JOIN|LIMIT|ROUND|LAG|ROW_NUMBER|YEAR)\b/g, (m, a) => `<span class="${a ? 'st' : 'kw'}">${m}</span>`);
let cur = 0;
const showQ = i => { cur = i; $('q').innerHTML = paint(QUERIES[i].sql); $('copy').textContent = 'Copy query';
  $('res').innerHTML = `<thead><tr>${QUERIES[i].head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${QUERIES[i].rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
$('tabs').innerHTML = QUERIES.map((q, i) => `<button type="button" data-i="${i}">${q.tab}</button>`).join('');
$('tabs').onclick = e => e.target.dataset.i && showQ(+e.target.dataset.i); showQ(0);
$('copy').onclick = () => navigator.clipboard.writeText(QUERIES[cur].sql).then(() => $('copy').textContent = 'Copied', () => $('copy').textContent = 'Select the text to copy');

/* ---------- layout helpers ---------- */
const stage = $('stage'), lab = $('lab'), gl = $('gl').getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let W, H, box, big, rnd, rn2;
const size = () => { W = stage.clientWidth; H = stage.clientHeight; big = W > 820; box = big ? { x: W * .43, y: H * .1, w: W * .52, h: H * .78 } : { x: 18, y: 34, w: W - 36, h: H * .42 }; };
const L = (x, y, html, c = '', t = 'translate(-50%,0)') => `<span class="${c}" style="left:${x}px;top:${y}px;transform:${t}">${html}</span>`;
const line = (x1, y1, x2, y2) => `<i style="left:${x1}px;top:${y1}px;width:${Math.hypot(x2 - x1, y2 - y1)}px;transform:rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)"></i>`;
const dot = (w, h, n) => Math.max(1.6, Math.min(8, Math.sqrt(w * h / Math.max(1, n)) * .74));
const pick = f => { const o = []; for (let i = 0; i < N; i++) if (f(i)) o.push(i); return o; };
const groups = (n, f) => { const g = Array.from({ length: n }, () => []); for (let i = 0; i < N; i++) { const k = f(i); if (k >= 0) g[k].push(i); } return g; };
/* a still scene keeps the place, colour, size and strength of every point */
const still = build => ({ build() { this.X = new Float32Array(N); this.Y = new Float32Array(N); this.C = new Uint8Array(N); this.S = new Float32Array(N); this.A = new Float32Array(N); return build.call(this); },
  at(i, o) { o.x = this.X[i]; o.y = this.Y[i]; o.c = COL[this.C[i]]; o.a = this.A[i]; o.s = this.S[i]; } });
/* spread the given points evenly over a block, from the bottom up */
const block = (s, ids, x, y, w, h, c, a = .95) => { const n = ids.length; if (!n || w <= 0 || h <= 0) return; const cols = Math.max(1, Math.round(Math.sqrt(n * w / h))), rows = Math.ceil(n / cols), z = dot(w, h, n);
  for (let k = 0; k < n; k++) { const i = ids[k]; s.X[i] = x + (k % cols + .5 + (rnd[i] - .5) * .55) * w / cols; s.Y[i] = y + h - ((k / cols | 0) + .5 + (rn2[i] - .5) * .55) * h / rows; s.C[i] = c; s.A[i] = a; s.S[i] = z; } };

/* ---------- scenes ---------- */
const PLAY = 14, HOLD = 5;
const scenes = [
  { clock: 1, landA: .6, build() { const bx = big ? { x: W * .415, y: H * .14, w: W * .57, h: H * .74 } : { x: 8, y: 44, w: W - 16, h: H * .36 }; this.k = Math.min(bx.w / 960, bx.h / 600); this.x0 = bx.x + bx.w / 2 - 487 * this.k; this.y0 = bx.y + bx.h / 2 - 305 * this.k; this.tot = null; return ''; },
    tick(time, run) { const u = run > 9e3 ? PLAY : run % (PLAY + HOLD); this.d = Math.min(1, u / PLAY) * DAYS; if (!this.cum) { this.cum = new Float64Array(DAYS + 1); for (let i = 0; i < N; i++) this.cum[day[i] + 1] += sales[i]; for (let k = 1; k <= DAYS; k++) this.cum[k] += this.cum[k - 1]; }
      const dd = Math.min(DAYS - 1, this.d | 0), dt = new Date(Date.UTC(2020, 0, 1 + dd)); $('clock').innerHTML = `${MON[dt.getUTCMonth()]} ${dt.getUTCFullYear()}<small>$${Math.round(this.cum[Math.min(DAYS, dd + 1)] / 1e6)}M sold so far</small>`; },
    map(x, y, o) { o.x = this.x0 + x * this.k; o.y = this.y0 + y * this.k; },
    at(i, o, time) { const c = DATA.cities[city[i]], age = this.d - day[i], q = Math.sqrt(sc[i]) * 1.75, an = sc[i] * 2.39996; this.map(c[2] + Math.cos(an) * q, c[3] + Math.sin(an) * q, o); const e = Math.min(1, Math.max(0, age / 9)); o.y -= (1 - e) * (1 - e) * 60; o.c = COL[first[i] ? 0 : 1]; o.a = e * (.70 + .25 * Math.sin(time * 1.6 + rnd[i] * 20)); o.s = (big ? 1.5 : 1.1) + Math.sqrt(sales[i]) / (big ? 210 : 330) + (age >= 0 && age < 22 ? 3.4 * (1 - age / 22) : 0); } },
  still(function () { const g = [pick(i => !y21(i)), pick(i => y21(i) && first[i]), pick(i => y21(i) && !first[i])], v = g.map(k => sum(k, sales)), mx = v[1] + v[2], b0 = box.y + box.h - 42, h = box.h - 92, w = box.w * (big ? .38 : .32), x2 = box.x + box.w * (big ? .52 : .60), f = q => h * q / mx;
    block(this, g[0], box.x, b0 - f(v[0]), w, f(v[0]), 0); block(this, g[1], x2, b0 - f(v[1]), w, f(v[1]) - 4, 0); block(this, g[2], x2, b0 - h, w, f(v[2]) - 4, 1);
    return L(box.x + w / 2, b0 - f(v[0]) - 34, `<b>${mil(v[0])}</b>`) + L(box.x + w / 2, b0 + 8, big ? '2020, nine states' : '2020') + L(x2 + w / 2, b0 - h - 34, `<b>${mil(mx)}</b>`) + L(x2 + w / 2, b0 + 8, big ? '2021, 46 states' : '2021') + L(x2 - 12, b0 - f(v[1]) - f(v[2]) / 2 - 18, `<b>${mil(v[2])}</b>41 new states`, 'hot', 'translate(-100%,0)') + L(x2 - 12, b0 - f(v[1]) / 2 - 18, `<b>${mil(v[1])}</b>first nine`, '', 'translate(-100%,0)'); }),
  still(function () { const g = groups(8, quarter), w = box.w / 8, b0 = box.y + box.h - 52, h = box.h - 96; let s = '';
    g.forEach((ids, k) => { const x = box.x + w * k + (k > 3 ? 6 : 0), cw = w * .82, m = [0, 1, 2].map(q => ids.filter(i => meth[i] === q)), v = m.map(q => sum(q, sales)), t = v[0] + v[1] + v[2]; let y = b0; [0, 1, 2].forEach(q => { const hh = h * v[q] / t; block(this, m[q], x, y - hh, cw, hh - 3, [2, 3, 1][q]); y -= hh; }); s += L(x + cw / 2, b0 - h - 26, `<strong>${v[2] / t < .1 ? (v[2] / t * 100).toFixed(1) : Math.round(v[2] / t * 100)}%</strong>`, 'hot') + L(x + cw / 2, b0 + 6, 'Q' + (k % 4 + 1), 'ax'); });
    return s + L(box.x + w * 2, b0 + 26, '2020') + L(box.x + w * 6 + 6, b0 + 26, '2021'); }),
  still(function () { const g = groups(5, i => reg[i]), v = g.map(k => sum(k, sales)), t = v.reduce((p, q) => p + q, 0), gap = big ? 10 : 5, b0 = box.y + box.h - 46, h = box.h - 60; let x = box.x, s = '';
    g.forEach((ids, k) => { const w = (box.w - gap * 4) * v[k] / t, f = sum(ids, profit) / v[k], z = [...ids].sort((p, q) => rnd[p] - rnd[q]), n = Math.round(z.length * f); block(this, z.slice(0, n), x, b0 - h * f, w, h * f - 3, k ? 0 : 1); block(this, z.slice(n), x, b0 - h, w, h * (1 - f), 3, .6); s += L(x + w / 2, b0 - h * f - 36, `<b>${(f * 100).toFixed(0)}%</b>`, k ? '' : 'hot') + L(x + w / 2, b0 + 8 + (!big && k % 2 ? 16 : 0), DATA.regions[k]); x += w + gap; }); return s; }),
  still(function () { const ns = DATA.states.length, g = groups(ns, i => DATA.cities[city[i]][1]), b0 = box.y + box.h - 50, h = box.h - 70, w = box.w - 44, x0 = box.x + 44, PX = p => x0 + (p - 28) / 44 * w, PY = m => b0 - (m - 22) / 32 * h; let s = '';
    g.forEach((ids, k) => { const t = sum(ids, sales), m = sum(ids, profit) / t * 100, p = t / sum(ids, units), rr = Math.sqrt(t / 1e6) * (big ? 2.5 : 1.3), c = m < 32.5 ? 1 : 0, n = ids.length; ids.forEach((i, q) => { const a = q * 2.39996, r = Math.sqrt((q + .5) / n) * rr; this.X[i] = PX(p) + Math.cos(a) * r; this.Y[i] = PY(m) + Math.sin(a) * r; this.C[i] = c; this.A[i] = .8; this.S[i] = big ? 1.7 : 1.3; });
      const nm = DATA.states[k], o = { Hawaii: [0, 12], Washington: [0, -34], Alabama: [0, -32], Tennessee: [0, -32], 'New York': [0, 24], Texas: [0, -44], California: [0, 24], Utah: [0, -28] }[nm]; if (o && (big || !'New York Utah'.includes(nm))) s += L(PX(p), PY(m) + o[1], nm, c ? 'hot' : ''); });
    for (const m of [30, 40, 50]) s += L(x0 - 8, PY(m), m + '%', 'ax', 'translate(-100%,-50%)'); for (const p of [30, 40, 50, 60, 70]) s += L(PX(p), b0 + 6, '$' + p, 'ax');
    return s + line(x0, b0, x0 + w, b0) + L(x0 + w / 2, b0 + 26, 'Average price of one pair or piece', 'ax') + L(box.x, box.y - 8, 'Kept as profit', 'ax', 'none'); }),
  still(function () { const g = groups(6, i => prod[i]), v = g.map(k => sum(k, profit)), w = box.w / 6, b0 = box.y + box.h - 56, h = box.h - 104; let s = '';
    g.forEach((ids, k) => { const x = box.x + w * k, cw = w * .82, hh = h * v[k] / v[0]; block(this, ids, x, b0 - hh, cw, hh, k < 2 ? 1 : 0); s += L(x + cw / 2, b0 - hh - 34, `<b>$${Math.round(v[k] / 1e6)}M</b>`, k < 2 ? 'hot' : '') + L(x + cw / 2, b0 + 8, DATA.products[k].replace("'s ", "'s<br>").replace(' Footwear', big ? '<br>footwear' : '<br>shoes').replace('Apparel', 'apparel').replace('Street', 'street').replace('Athletic', big ? 'athletic' : 'sport'), 'ctr'); }); return s; }),
];

/* ---------- drawing ---------- */
let prog, U = {}, buf, D, now = -1, prev = 0, t0 = 0, sceneT = 0, NL, land;
function start() {
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;attribute vec4 c;attribute float s;uniform vec2 res;uniform float dpr;varying vec4 v;varying float z;void main(){gl_Position=vec4(p/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=s*dpr;z=s*dpr;v=c;}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;varying float z;void main(){float d=length(gl_PointCoord-.5);float a=v.a*(z>2.5?smoothstep(.5,.36,d):1.);gl_FragColor=vec4(v.rgb*a,a);}'));
  gl.linkProgram(prog); gl.useProgram(prog); U.res = gl.getUniformLocation(prog, 'res'); U.dpr = gl.getUniformLocation(prog, 'dpr');
  NL = land.length / 2; D = new Float32Array((N * 2 + NL) * 7); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);
  [['p', 2, 0], ['c', 4, 8], ['s', 1, 24]].forEach(a => { const l = gl.getAttribLocation(prog, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 28, a[2]); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(BG[0], BG[1], BG[2], 1);
}
function go(s, jump) {
  if (s === now && !jump) return; prev = jump || now < 0 ? s : now; now = s; t0 = performance.now() - (jump ? 5000 : 0); const html = scenes[s].build();
  sceneT = performance.now() + (jump ? 0 : 900); lab.style.opacity = 0; $('clock').style.opacity = scenes[s].clock ? 1 : 0; clearTimeout(go.k); go.k = setTimeout(() => { lab.innerHTML = html; lab.style.opacity = 1; }, jump || calm ? 0 : 900);
}
function resize() { size(); const d = Math.min(devicePixelRatio || 1, 2), c = $('gl'); c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.res, W, H); gl.uniform1f(U.dpr, d); scenes[0].build(); if (now >= 0) go(now, true); }
const a = { x: 0, y: 0, c: COL[0], a: 1, s: 2 }, b = { ...a };
function frame(ms) {
  requestAnimationFrame(frame); if (stage.getBoundingClientRect().bottom < 0) return;
  const steps = $('steps').children, mid = innerHeight * (big ? .62 : .8); let s = 0; for (let i = 0; i < steps.length; i++) if (steps[i].getBoundingClientRect().top < mid) s = i; go(s);
  const time = calm ? 3 : ms / 1000, t = calm ? 1 : Math.min(1, (ms - t0) / 1700), run = calm ? 1e4 : Math.max(0, (ms - sceneT) / 1000);
  const S = scenes[now], R = scenes[prev], same = t >= 1 || prev === now; let q = 0;
  const put = (x, y, c, al, z) => { D[q++] = x; D[q++] = y; D[q++] = c[0]; D[q++] = c[1]; D[q++] = c[2]; D[q++] = al; D[q++] = z; };
  if (S.tick) S.tick(time, run); if (!same && R.tick) R.tick(time, 1e4);
  const mapOf = (o, k) => { if (!o.map || k <= 0) return; for (let i = 0; i < NL; i++) { o.map(land[i * 2], land[i * 2 + 1], a); put(a.x, a.y, LAND, k * (o.landA || .5), big ? 1.8 : 1.3); } };
  if (same) mapOf(S, 1); else if (S.map) mapOf(S, t); else mapOf(R, 1 - t);
  for (let i = 0; i < N; i++) { S.at(i, b, time, run); if (!same) { R.at(i, a, time, 1e4); let k = Math.min(1, Math.max(0, t * 1.5 - rnd[i] * .5)); k = k * k * (3 - 2 * k); const w = Math.sin(k * 3.1416) * 40 * (rn2[i] - .5); put(a.x + (b.x - a.x) * k + w, a.y + (b.y - a.y) * k + w, k > .5 ? b.c : a.c, a.a + (b.a - a.a) * k, a.s + (b.s - a.s) * k); } else if (b.a > .01) put(b.x, b.y, b.c, b.a, b.s); }
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, q)); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, q / 7);
}
(async () => {
  const un = async s => (await new Response(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let r = 7; const f = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd = new Float32Array(N).map(f); rn2 = new Float32Array(N).map(f);
  unpack(await un(DATA.data)); land = new Int16Array(await un(DATA.land)); replay(); $('cap').oninput = replay;
  start(); resize(); addEventListener('resize', resize); $('load').remove(); requestAnimationFrame(frame);
})().catch(e => { console.error(e); $('load').textContent = 'The moving charts need a newer browser. Everything below still works.'; });
}
