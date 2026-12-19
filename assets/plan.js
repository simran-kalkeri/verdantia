// Verdantia's network, traced from the team's hand-drawn plan (assets/plan.webp). Positions are pixels on that drawing.
export const W = 1668, H = 1928;
const LINES = [
  [[17, 62, 722], [190, 712], [13, 328, 735], [410, 780], [9, 497, 882], [560, 985], [5, 635, 1037], [710, 1062], [1, 757, 1103]],
  [[1, 757, 1103], [2, 868, 1060], [925, 1005], [6, 948, 960], [990, 905], [10, 1042, 865], [1105, 805], [14, 1147, 752], [1180, 665], [18, 1282, 580], [1420, 505], [21, 1505, 407], [1545, 290], [24, 1595, 207]],
  [[1, 757, 1103], [768, 1170], [3, 805, 1250], [7, 888, 1368], [960, 1430], [11, 1055, 1445], [1130, 1455], [15, 1213, 1435], [1290, 1550], [19, 1408, 1672], [1500, 1702], [22, 1610, 1695]],
  [[1, 757, 1103], [690, 1130], [4, 632, 1162], [582, 1215], [8, 577, 1298], [12, 607, 1437], [640, 1540], [16, 650, 1625], [645, 1750], [20, 575, 1865], [480, 1888], [23, 370, 1868], [190, 1868], [75, 1830], [25, 28, 1735], [32, 1630], [100, 1530], [200, 1492], [26, 290, 1490], [335, 1430], [310, 1330], [230, 1250], [140, 1205], [27, 62, 1195]],
];
const KM = { "1-2": 1, "1-3": 1, "1-4": 1, "1-5": 1, "2-6": 2, "6-10": 1.5, "10-14": 2, "14-18": 3, "18-21": 5, "21-24": 4, "3-7": 1.5, "7-11": 2, "11-15": 3, "15-19": 5, "19-22": 4, "4-8": 2, "8-12": 1.5, "12-16": 2, "16-20": 3, "20-23": 2, "23-25": 4, "25-26": 5, "26-27": 6, "5-9": 1.5, "9-13": 2, "13-17": 3 };
const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

export const STATIONS = {};
export const LINKS = []; // { a, b, km, pts: [[x, y], ...] } with a nearer the centre
function spline(p, n) { // Catmull-Rom through every point
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); }
  }
  out.push(p[p.length - 1]); return out;
}
for (const line of LINES) {
  const pts = spline(line.map((q) => q.slice(-2)), 14); let from = -1, at = 0;
  line.forEach((q, i) => {
    if (q.length < 3) return; STATIONS[q[0]] = [q[1], q[2]];
    if (from >= 0) { let seg = pts.slice(at * 14, i * 14 + 1), a = from, b = q[0]; if (line[0][0] === 17) { seg = seg.reverse(); [a, b] = [b, a]; } LINKS.push({ a, b, km: KM[key(a, b)], pts: seg }); }
    from = q[0]; at = i;
  });
}
const NEXT = {}; for (const l of LINKS) { (NEXT[l.a] ||= []).push([l.b, l.km, l]); (NEXT[l.b] ||= []).push([l.a, l.km, l]); }

/** Dijkstra from one station. `order` is the order stations are settled in, stopping at `to` if given. */
export function dijkstra(from, to) {
  const km = { [from]: 0 }, prev = {}, done = new Set(), order = [];
  for (;;) {
    let u = null; for (const k in km) if (!done.has(+k) && (u === null || km[k] < km[u])) u = +k;
    if (u === null) break; done.add(u); order.push(u); if (u === to) break;
    for (const [v, w, link] of NEXT[u]) if (!(v in km) || km[u] + w < km[v]) { km[v] = km[u] + w; prev[v] = [u, link]; }
  }
  const route = []; if (to !== undefined) for (let v = to; v !== from; v = prev[v][0]) route.unshift({ from: prev[v][0], to: v, link: prev[v][1] });
  return { km, order, route };
}
/** Prim from station 1, choosing among all 351 pairs of stations. */
export function prim() {
  const all = {}; for (const s in STATIONS) all[s] = dijkstra(+s).km;
  const inside = [1], laid = [], ids = Object.keys(STATIONS).map(Number);
  while (inside.length < ids.length) {
    let best = null; for (const a of inside) for (const b of ids) if (!inside.includes(b) && (!best || all[a][b] < best.km)) best = { a, b, km: all[a][b] };
    inside.push(best.b); laid.push({ ...best, link: LINKS.find((l) => (l.a === best.a && l.b === best.b) || (l.a === best.b && l.b === best.a)) });
  }
  return laid;
}
