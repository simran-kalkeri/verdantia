import { W, H, STATIONS, dijkstra, prim } from "./plan.js?v=10";

const $ = (s) => document.querySelector(s), root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches, isDark = () => root.dataset.theme === "dark", wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
const themed = [], seen = new Map(), eye = new IntersectionObserver((es) => es.forEach((e) => seen.get(e.target)?.(e.isIntersecting)), { threshold: 0.2 }), watch = (el, fn) => { seen.set(el, fn); eye.observe(el); };
$("#theme").onclick = () => { root.dataset.theme = isDark() ? "light" : "dark"; localStorage.setItem("verdantia-theme", root.dataset.theme); themed.forEach((f) => f()); };
const ids = Object.keys(STATIONS).map(Number);

/* ---------- the city ---------- */
const hero = $(".hero"), canvas = $("#city"), pins = {}, pick = $("#t-to"), flip = $("#flip");
for (const s of ids) {
  const b = document.createElement("button"); b.innerHTML = `<i>${s}</i>`; b.setAttribute("aria-label", `Go to station ${s}`); b.onclick = () => ride(s); $("#stops").append(b); pins[s] = b;
  pick.add(new Option(s, s));
}
pick.insertBefore(new Option("?", ""), pick.firstChild); pick.value = ""; pick.onchange = () => pick.value && ride(+pick.value);
let town = null, next = null;
const mark = (cls, list) => ids.forEach((s) => pins[s].classList.toggle(cls, list.includes(s)));
function ride(to) {
  if (!town) return; if (!town.built) raise(true);
  const from = town.train(); if (to === from) return;
  const r = town.go(to, () => { mark("here", [to]); mark("goal", []); $("#t-what").textContent = `${n(r.route.length, "stop")} from station ${from}`; pick.value = to; if (next && next !== to) { const g = next; next = null; ride(g); } });
  if (!r) { next = to; return; } // already moving: go there afterwards
  mark("seen", []); mark("way", []);
  $("#t-from").textContent = from; pick.value = to; mark("goal", [to]); $("#t-what").textContent = "Looking outwards from the train"; $("#t-km").textContent = "0 km";
  town.onSettle = (s) => { pins[s].classList.add("seen"); $("#t-km").textContent = `${r.km[s]} km`; if (s === to) { mark("way", [from, ...r.route.map((l) => l.to)]); $("#t-what").textContent = `Shortest way, ${r.order.length} of 27 checked`; } };
}
const n = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
function raise(on) { town.build(on); flip.textContent = on ? "See our pencil plan" : "Build it again"; hero.classList.toggle("flat", !on); }
flip.onclick = () => town && raise(!town.built);
function fit() {
  if (!town) return; const w = hero.clientWidth, h = hero.clientHeight, slim = w < 900, say = $(".say"), low = say.offsetTop + say.offsetHeight;
  town.size(w, h, slim ? [10, low + 8, w - 10, h - 182] : [w * 0.375, 64, w * 0.985, h - 20], slim);
}
(async () => {
  try {
    const { city } = await import("./city.js?v=10");
    town = city(canvas, { still, onFrame: () => { for (const s of ids) { const [x, y] = town.where(s); pins[s].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; } } });
  } catch (e) { console.warn("3D city unavailable", e); $("#stops").remove(); hero.classList.add("no3d"); return; }
  town.theme(isDark()); themed.push(() => town.theme(isDark())); fit(); new ResizeObserver(fit).observe(hero); document.fonts.ready.then(fit); mark("here", [1]);
  let on = true, busy = false; watch(hero, (v) => { on = v; if (v && !busy) tick(); });
  const tick = () => { busy = on; if (!on) return; town.draw(performance.now()); requestAnimationFrame(tick); }; tick();
  if (!still) setTimeout(() => raise(true), 1500);
  let grab = null; canvas.onpointerdown = (e) => { grab = e.clientX; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = (e) => { if (grab !== null && town.built) { town.turn(-(e.clientX - grab) / 300); grab = e.clientX; } }; canvas.onpointerup = canvas.onpointercancel = () => (grab = null);
})();

/* ---------- least track ---------- */
{
  const c = $("#sheet"), g = c.getContext("2d"), laid = prim(), lay = $("#lay"), plan = new Image(); let at = 0, run = 0, ink = null;
  const tint = () => { // the pencil plan, redrawn in the page's own colours
    if (!plan.complete || !plan.naturalWidth) return; const k = document.createElement("canvas"); k.width = W; k.height = H; const q = k.getContext("2d"); q.drawImage(plan, 0, 0); const d = q.getImageData(0, 0, W, H), a = d.data, [r, e, b] = isDark() ? [190, 222, 196] : [38, 52, 44]; for (let i = 0; i < a.length; i += 4) { a[i + 3] = Math.max(0, Math.min(255, (248 - a[i + 1]) * 1.3)) * 0.62; a[i] = r; a[i + 1] = e; a[i + 2] = b; } q.putImageData(d, 0, 0); ink = k;
  };
  function draw() {
    const whole = Math.floor(at), part = at - whole, dark = isDark(); g.clearRect(0, 0, W, H); if (ink) g.drawImage(ink, 0, 0); g.lineJoin = g.lineCap = "round";
    laid.forEach((l, i) => { if (i > whole || (i === whole && !part)) return; let p = l.link.pts; if (l.link.a !== l.a) p = [...p].reverse(); const m = i < whole ? p.length : Math.max(2, Math.ceil(p.length * part)); for (const [w, col] of [[26, dark ? "#123f38" : "#fff8e4"], [15, "#ff4b33"]]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); p.slice(0, m).forEach((q, j) => (j ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); } });
    const inside = new Set([1, ...laid.slice(0, whole).map((l) => l.b)]); g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 34px 'Instrument Sans', sans-serif";
    for (const s of ids) { const [x, y] = STATIONS[s], on = inside.has(s), px = Math.max(34, x), r = on ? 31 : 27; g.beginPath(); g.arc(px, y, r, 0, 7); g.fillStyle = on ? "#ff4b33" : dark ? "#123f38" : "#fff8e4"; g.fill(); g.lineWidth = 5; g.strokeStyle = on ? "#ff4b33" : dark ? "#f4efd8" : "#26342c"; g.stroke(); g.fillStyle = on ? "#fff" : dark ? "#f4efd8" : "#26342c"; g.fillText(s, px, y + 2); }
    $("#p-km").textContent = laid.slice(0, whole).reduce((t, l) => t + l.km, 0); $("#p-n").textContent = inside.size; lay.value = whole;
    const l = laid[whole - 1]; $("#p-say").textContent = !whole ? "" : whole === 26 ? "Every station is joined, and it is exactly the network we had drawn by hand." : `Next shortest: ${l.a} to ${l.b}, ${l.km} km.`;
  }
  const play = () => { cancelAnimationFrame(run); if (still) { at = 26; return draw(); } if (at >= 26) at = 0; let t0 = performance.now(); const step = (now) => { at = Math.min(26, at + Math.min(0.05, (now - t0) / 1000) * 3.4); t0 = now; draw(); if (at < 26) run = requestAnimationFrame(step); }; run = requestAnimationFrame(step); };
  lay.oninput = () => { cancelAnimationFrame(run); at = +lay.value; draw(); }; $("#p-play").onclick = play;
  plan.onload = () => { tint(); draw(); }; plan.src = new URL("plan.webp", import.meta.url).href; themed.push(() => { tint(); draw(); }); document.fonts.ready.then(draw); let first = true; watch(c, (v) => { if (v && first && at === 0) { first = false; play(); } });
}

/* ---------- departures ---------- */
{
  const km = dijkstra(1).km, start = [["09:05", 22], ["07:40", 13], ["10:20", 27], ["08:15", 24], ["07:10", 8], ["11:30", 19], ["08:50", 16], ["09:45", 6]], box = $("#flaps"), ABC = " 0123456789:.abcdefghijklmnopqrstuvwxyzS"; let order = start.map((r) => ({ time: r[0], to: r[1], km: km[r[1]] })), turn = 0;
  box.innerHTML = `<div class="head" role="row"><span role="columnheader">Leaves</span><span role="columnheader">Going to</span><span role="columnheader">Distance</span></div>` + order.map(() => `<div role="row">${[5, 10, 7].map((k) => `<span role="cell">${"<i> </i>".repeat(k)}</span>`).join("")}</div>`).join("");
  const rows = [...box.children].slice(1).map((r) => [...r.querySelectorAll("i")]), text = (o) => o.time + `Station ${o.to}`.padEnd(10) + `${o.km} km`.padStart(7);
  async function flap() {
    const me = ++turn; rows.forEach((r, i) => r[0].closest("[role=row]").setAttribute("aria-label", text(order[i])));
    if (still) return rows.forEach((r, i) => [...text(order[i])].forEach((ch, j) => (r[j].textContent = ch)));
    for (let t = 0; t < 22; t++) { if (me !== turn) return; rows.forEach((r, i) => [...text(order[i])].forEach((ch, j) => { const end = 5 + i * 1.4 + (j % 7) * 0.7; if (t >= end) r[j].textContent = ch; else if (r[j].textContent !== ch) r[j].textContent = ABC[(t * 7 + j * 5 + i * 3) % ABC.length]; })); await wait(42); }
  }
  function merge(list, by) { // merge sort that counts its comparisons
    let seen = 0; const go = (a) => { if (a.length < 2) return a; const m = a.length >> 1, l = go(a.slice(0, m)), r = go(a.slice(m)), out = []; while (l.length && r.length) { seen++; out.push(by(l[0]) <= by(r[0]) ? l.shift() : r.shift()); } return [...out, ...l, ...r]; }; return [go(list), seen];
  }
  document.querySelectorAll("[data-sort]").forEach((b) => (b.onclick = () => {
    const k = b.dataset.sort; if (k === "mix") { order = [...order].sort(() => Math.random() - 0.5); $("#b-say").textContent = "Distances are from station 1. The times are samples."; }
    else { let seen; [order, seen] = merge(order, (o) => o[k]); $("#b-say").textContent = `Merge sort put 8 trains in order with ${seen} comparisons.`; } flap();
  })); flap();
}

/* ---------- lockers ---------- */
{
  const N = 12, box = $("#doors"), held = Array.from({ length: N }, () => []), code = (s) => [...s.toLowerCase()].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 9973, 7), who = $("#who"), same = (a, b) => a.toLowerCase() === b.toLowerCase();
  box.innerHTML = Array.from({ length: N }, (_, i) => `<div><i>${i + 1}</i></div>`).join("");
  for (const s of ["Asha", "Kabir", "Meera", "Rohan", "Zoya", "Dev", "Tara"]) held[code(s) % N].push(s);
  function find(name) {
    const n = code(name), i = n % N; if (!held[i].some((h) => same(h, name))) held[i].push(name);
    [...box.children].forEach((d, j) => { d.classList.toggle("open", i === j); d.querySelectorAll("span, b").forEach((x) => x.remove()); });
    for (const h of [name, ...held[i].filter((h) => !same(h, name)).slice(-2)]) { const e = document.createElement(h === name ? "b" : "span"); e.textContent = h; box.children[i].append(e); }
    const sum = $("#l-sum"); sum.replaceChildren(); for (const [big, small] of [[name, "the name"], [n.toLocaleString("en-US"), "as a number"], [`Locker ${i + 1}`, "open this one"]]) { const e = document.createElement("span"), b = document.createElement("b"); b.textContent = big; e.append(b, small); sum.append(e); }
  }
  $("#stow").onsubmit = (e) => { e.preventDefault(); const name = who.value.trim(); if (!name) return who.focus(); find(name); };
  find("Meera");
}

/* ---------- lost and found ---------- */
{
  const TEXT = "blue bottle, left shoe, red umbrella, house keys, tiffin box, school bag, black wallet, teddy bear, reading glasses, one glove", tape = $("#tape"), lens = $("#lens"), CELL = 1.6; let turn = 0; tape.innerHTML = [...TEXT].map((c) => `<b>${c}</b>`).join("");
  const at = (i, w) => { tape.style.transform = `translateX(${-(i + w / 2) * CELL}rem)`; lens.style.width = `${w * CELL}rem`; lens.style.marginLeft = `calc(${(-w * CELL) / 2}rem - 4px)`; }; at(8, 8);
  $("#seek").onsubmit = async (e) => {
    e.preventDefault(); const me = ++turn, word = $("#what").value.trim().toLowerCase(), say = $("#s-say"); if (!word) return; [...tape.children].forEach((b) => b.classList.remove("hit")); let checks = 0;
    for (let i = 0; i + word.length <= TEXT.length; i++) { let j = 0; while (j < word.length) { checks++; if (TEXT[i + j] !== word[j]) break; j++; } at(i, word.length); if (j === word.length) { for (let k = 0; k < j; k++) tape.children[i + k].classList.add("hit"); say.textContent = `Found “${word}” after ${n(checks, "letter check")}.`; return; } say.textContent = `${n(checks, "letter check")} so far`; await wait(34); if (me !== turn) return; }
    say.textContent = `No “${word}” here. It took ${checks} letter checks to be sure.`;
  };
}

/* ---------- budget ---------- */
{
  const ITEMS = [["Water", 3800, "Water for homes and farms, and flood control.", "#12a5a0"], ["Education, sport, arts", 21000, "Schools and colleges, sports arenas and museums.", "#ffc21f"], ["Network", 2000, "Optical fibre, broadband and network towers.", "#f0569a"], ["Transport", 7000, "Buses, the metro and roads.", "#ff4b33"], ["Homes", 25000, "Apartments and plots for the people who live here.", "#ff7a2f"], ["Law", 1500, "Police stations, and district and high courts.", "#8b4fd0"], ["Health", 10000, "Hospitals and pharmacies.", "#ffffff"], ["Power", 4000, "Solar grids, windmills and energy storage.", "#f7a600"], ["Offices", 4000, "Tech parks and small shops.", "#12a5a0"]];
  const sky = $("#sky"), COLS = innerWidth < 700 ? 5 : 9, inr = (v) => `₹${v.toLocaleString("en-IN")} crore`; let lit = [];
  ITEMS.forEach(([name, v, what, colour], i) => {
    const rows = Math.ceil(v / 100 / COLS), b = document.createElement("button"); b.innerHTML = `<b>${(v / 1000).toLocaleString("en-IN")}k</b><i style="--c:${colour};--r:${COLS * 10 + 8}/${rows * 12 + 10}"><canvas width="${(COLS * 10 + 8) * 3}" height="${(rows * 12 + 10) * 3}"></canvas></i><span>${name}</span>`; b.setAttribute("aria-label", `${name}, ${inr(v)}`);
    b.onclick = b.onmouseenter = () => { [...sky.children].forEach((x) => x.classList.toggle("on", x === b)); $("#m-say").textContent = `${name}: ${inr(v)}, ${Math.round((v / 78300) * 100)}% of the budget. ${what}`; };
    sky.append(b); const g = b.querySelector("canvas").getContext("2d"); g.scale(3, 3); lit.push({ g, n: v / 100, rows, white: colour === "#ffffff" });
  });
  const paint = (p = 1) => lit.forEach(({ g, n: count, rows, white }, q) => { g.clearRect(0, 0, 999, 999); const on = Math.round(count * p); for (let i = 0; i < count; i++) { const r = rows - 1 - Math.floor(i / COLS), c = i % COLS; g.fillStyle = i < on ? (isDark() ? ((i * 7 + q * 3) % 11 < 8 ? "#ffe9a3" : "#5b4a2c") : white ? "#12a5a0" : "#fffbe9") : "#0002"; g.fillRect(6 + c * 10, 7 + r * 12, 6, 7.5); } });
  themed.push(() => paint()); paint(still ? 1 : 0); sky.children[3].onclick(); let done = still; watch(sky, (v) => { if (!v || done) return; done = true; const t0 = performance.now(), step = (now) => { const p = Math.min(1, (now - t0) / 1500); paint(p); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
}
