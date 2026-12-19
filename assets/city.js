// The Verdantia model: the team's pencil plan, and the city that grows out of it.
import * as THREE from "three";
import { W, H, STATIONS, LINKS, dijkstra } from "./plan.js?v=10";

const { sin, cos, abs, min, max, hypot, PI } = Math, U = 100; // 100 pixels on the drawing = 1 unit
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = (t) => t * t * (3 - 2 * t), pop = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
const X = (x) => (x - W / 2) / U, Z = (y) => (y - H / 2) / U, HUB = STATIONS[1];
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const ROADS = [[26, [385, 0], [382, 640]], [26, [380, 690], [378, 1100]], [26, [378, 1120], [385, 1535]], [26, [385, 1605], [385, 1928]], [20, [762, 0], [762, 1015]], [20, [765, 1205], [765, 1548]], [26, [1110, 0], [1104, 655]], [26, [1103, 710], [1100, 1515]], [26, [1100, 1570], [1104, 1928]],
  [24, [0, 640], [360, 652]], [24, [410, 656], [1072, 678]], [24, [1128, 688], [1668, 700]], [24, [0, 1112], [1668, 1114]], [24, [0, 1572], [355, 1570]], [24, [420, 1563], [1070, 1548]], [24, [1126, 1542], [1668, 1538]],
  [22, [405, 682], [690, 1015]], [22, [1080, 706], [842, 1012]], [22, [408, 1545], [690, 1208]], [22, [1080, 1518], [838, 1205]], [14, [690, 1015], [842, 1012], [884, 1110], [838, 1205], [690, 1208], [648, 1110], [690, 1015]],
  [12, [0, 296], [1110, 322]], [12, [1120, 220], [1325, 408], [1668, 426]], [12, [1128, 660], [1325, 408]], [12, [1110, 905], [1668, 905]], [12, [1408, 700], [1408, 1114]], [12, [180, 655], [180, 1112]], [12, [10, 870], [378, 872]], [12, [10, 988], [378, 990]], [12, [1302, 1114], [1302, 1538]], [12, [1100, 1338], [1302, 1338]], [12, [390, 1770], [880, 1665], [880, 1550]], [12, [200, 1660], [385, 1600]], [12, [1104, 1890], [1540, 1538]], [12, [1370, 1660], [1370, 1928]]];
const RIVER = [[1700, 1190], [1560, 1260], [1440, 1390], [1370, 1540], [1270, 1640], [1104, 1735], [880, 1800], [640, 1890], [480, 1960]];
const RAIL = [[-20, 530], [100, 500], [390, 478], [520, 425], [620, 320], [720, 160], [800, 70], [890, -20]];
const LAKES = [[160, 390, 62, 48], [1200, 108, 46, 40], [1502, 640, 92, 50], [258, 1718, 46, 56]];
// what the team wrote in each block: [x0, y0, x1, y1, kind]
const ZONES = [[85, 30, 290, 130, "home"], [85, 170, 225, 285, "home"], [235, 170, 290, 285, "tree"], [302, 60, 368, 285, "care"], [405, 20, 500, 285, "farm"], [508, 20, 638, 265, "home"], [648, 20, 752, 285, "farm"], [780, 20, 860, 120, "tree"], [870, 20, 1095, 130, "flat"], [780, 230, 1095, 310, "tree"], [890, 140, 1095, 220, "care"],
  [240, 310, 372, 450, "home"], [10, 310, 80, 460, "tree"], [15, 540, 105, 630, "tree"], [120, 540, 215, 630, "hall"], [275, 510, 368, 630, "hall"], [405, 310, 530, 400, "tree"], [640, 330, 750, 480, "mall"], [540, 440, 625, 550, "care"], [400, 530, 535, 645, "market"], [630, 540, 750, 650, "school"],
  [1130, 240, 1200, 380, "home"], [1230, 330, 1310, 400, "market"], [1130, 430, 1210, 560, "home"], [1335, 250, 1425, 395, "school"], [1440, 240, 1520, 340, "care"], [1330, 30, 1480, 215, "home"], [1500, 60, 1650, 175, "farm"], [1600, 300, 1655, 410, "home"], [1180, 450, 1240, 510, "tree"], [1545, 440, 1655, 560, "home"], [1250, 625, 1330, 685, "care"], [1340, 560, 1400, 685, "flat"], [1610, 600, 1655, 690, "tree"],
  [15, 665, 120, 700, "market"], [190, 662, 275, 692, "market"], [15, 755, 170, 860, "home"], [192, 765, 360, 860, "home"], [15, 885, 170, 975, "home"], [192, 885, 368, 978, "care"], [15, 1002, 170, 1098, "home"], [192, 1002, 368, 1098, "home"],
  [520, 690, 750, 800, "flat"], [600, 815, 750, 900, "flat"], [680, 915, 750, 985, "tower"], [775, 695, 1000, 800, "flat"], [775, 815, 910, 900, "flat"], [775, 915, 830, 985, "tower"], [405, 830, 470, 950, "home"], [402, 965, 480, 1095, "school"], [490, 1000, 610, 1095, "care"], [1020, 920, 1090, 1095, "flat"], [920, 1010, 1010, 1095, "mall"],
  [660, 1070, 720, 1100, "tower"], [700, 1030, 760, 1060, "tower"], [775, 1026, 830, 1046, "tower"], [800, 1090, 870, 1104, "tower"], [690, 1160, 745, 1200, "tower"], [830, 1125, 862, 1180, "tower"],
  [1425, 720, 1655, 885, "park"], [1425, 920, 1655, 1000, "school"], [1425, 1015, 1655, 1100, "home"], [1125, 925, 1200, 1095, "care"], [1320, 925, 1395, 1095, "flat"], [1215, 1040, 1300, 1095, "tree"], [1215, 920, 1300, 965, "tree"],
  [30, 1125, 110, 1185, "mall"], [120, 1125, 190, 1190, "market"], [210, 1125, 365, 1230, "home"], [10, 1250, 190, 1310, "home"], [15, 1325, 200, 1400, "flat"], [345, 1245, 368, 1540, "home"], [200, 1410, 290, 1470, "home"], [10, 1425, 95, 1520, "farm"], [140, 1520, 250, 1560, "home"],
  [400, 1130, 540, 1240, "school"], [400, 1260, 540, 1360, "flat"], [400, 1380, 500, 1440, "tower"], [655, 1290, 755, 1370, "tower"], [640, 1385, 755, 1440, "care"], [660, 1455, 755, 1540, "flat"], [500, 1470, 590, 1540, "home"],
  [920, 1130, 1088, 1200, "market"], [960, 1215, 1088, 1270, "flat"], [1000, 1285, 1088, 1370, "care"], [775, 1390, 850, 1535, "flat"], [880, 1480, 1030, 1540, "home"], [1115, 1125, 1290, 1325, "golf"], [1115, 1350, 1190, 1420, "flat"], [1120, 1480, 1200, 1525, "tree"], [1315, 1125, 1430, 1230, "school"], [1315, 1250, 1400, 1420, "home"], [1480, 1120, 1655, 1180, "tree"], [1560, 1330, 1655, 1525, "home"], [1440, 1440, 1545, 1525, "tree"],
  [110, 1590, 310, 1650, "home"], [70, 1670, 190, 1800, "school"], [315, 1660, 372, 1830, "mall"], [430, 1580, 560, 1660, "flat"], [400, 1680, 560, 1745, "care"], [680, 1570, 750, 1650, "market"], [770, 1570, 865, 1650, "flat"], [690, 1715, 830, 1790, "home"], [420, 1780, 560, 1840, "school"], [900, 1570, 1085, 1700, "tree"], [1120, 1590, 1200, 1650, "tree"], [1120, 1790, 1200, 1915, "farm"], [1215, 1760, 1355, 1915, "farm"], [1440, 1580, 1650, 1650, "home"], [1390, 1715, 1560, 1770, "care"], [1390, 1790, 1655, 1910, "home"], [640, 1800, 720, 1830, "tree"], [780, 1850, 1080, 1915, "tree"]];

const toSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)); return hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
const toLine = (x, y, p) => { let d = 1e9; for (let i = 1; i < p.length; i++) d = min(d, toSeg(x, y, p[i - 1], p[i])); return d; };
const PAINT = {
  day: { land: "#35b24a", lot: ["#43bd55", "#2ea744", "#4cc35a"], road: "#fff3d1", dash: "#e9cf95", water: "#49d0d6", shore: "#f9dc8c", farm: ["#f4c534", "#8bcf3c"], golf: "#7ddb5e", park: "#5fcf57", rail: "#5b4636", deck: 0xfff6de },
  night: { land: "#0a3a33", lot: ["#0c4139", "#09352f", "#0e463d"], road: "#2c5a4c", dash: "#57806a", water: "#0c6674", shore: "#1f5347", farm: ["#4a5a24", "#1b5238"], golf: "#12543f", park: "#115041", rail: "#041f1b", deck: 0x9db8a2 },
};

function paintGround(c, p) {
  const g = c.getContext("2d"), k = c.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = "round"; let i = 0;
  for (const [a, b, x, y, kind] of ZONES) {
    g.fillStyle = kind === "golf" ? p.golf : kind === "park" || kind === "tree" ? p.park : p.lot[i++ % 3]; g.beginPath(); g.roundRect(a - 5, b - 5, x - a + 10, y - b + 10, 8); g.fill();
    if (kind === "farm") for (let q = a, n = 0; q < x; q += 12, n++) { g.fillStyle = p.farm[n % 2]; g.fillRect(q, b, 12, y - b); }
  }
  const trace = (l) => { g.beginPath(); l.forEach((q, n) => (n ? g.lineTo(...q) : g.moveTo(...q))); }, curve = (l) => { g.beginPath(); g.moveTo(...l[0]); for (let n = 1; n < l.length - 1; n++) g.quadraticCurveTo(...l[n], (l[n][0] + l[n + 1][0]) / 2, (l[n][1] + l[n + 1][1]) / 2); g.lineTo(...l[l.length - 1]); };
  for (const [w, c2] of [[118, p.shore], [92, p.water]]) { g.lineWidth = w; g.strokeStyle = c2; curve(RIVER); g.stroke(); }
  for (const [x, y, a, b] of LAKES) for (const [q, c2] of [[9, p.shore], [0, p.water]]) { g.fillStyle = c2; g.beginPath(); for (let n = 0; n <= 40; n++) { const t = (n / 40) * 2 * PI, r = 1 + 0.09 * sin(3 * t + x); g.lineTo(x + cos(t) * (a * r + q), y + sin(t) * (b * r + q)); } g.fill(); }
  g.strokeStyle = p.road; for (const [w, ...l] of ROADS) { g.lineWidth = w; trace(l); g.stroke(); }
  g.strokeStyle = p.dash; g.setLineDash([9, 11]); g.lineCap = "butt"; for (const [w, ...l] of ROADS) if (w > 18) { g.lineWidth = 2; trace(l); g.stroke(); } g.setLineDash([]);
  for (const [x, y] of [[385, 658], [1100, 683], [385, 1570], [1097, 1543]]) { g.fillStyle = p.road; g.beginPath(); g.arc(x, y, 42, 0, 7); g.fill(); g.fillStyle = p.park; g.beginPath(); g.arc(x, y, 23, 0, 7); g.fill(); }
  g.fillStyle = p.park; g.beginPath(); [[1265, 705], [1350, 705], [1400, 750], [1400, 845], [1350, 893], [1265, 893], [1218, 845], [1218, 750]].forEach((q) => g.lineTo(...q)); g.fill();
  g.strokeStyle = p.rail; g.lineWidth = 15; g.setLineDash([4, 6]); g.lineCap = "butt"; curve(RAIL); g.stroke(); g.setLineDash([]); g.lineWidth = 2; for (const s of [-4, 4]) { curve(RAIL.map(([x, y]) => [x + s * 0.5, y + s])); g.stroke(); }
  g.globalCompositeOperation = "destination-in"; // the land fades into the page
  for (const [x0, y0, x1, y1] of [[0, 0, W, 0], [0, 0, 0, H]]) { const f = g.createLinearGradient(x0, y0, x1, y1), e = x1 ? 0.055 : 0.048; f.addColorStop(0, "#0000"); f.addColorStop(e, "#000"); f.addColorStop(1 - e, "#000"); f.addColorStop(1, "#0000"); g.fillStyle = f; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = "source-over";
}

/** Window grid on every wall; at night some of them are lit. */
function wallMaterial(u) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = u.night;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt; varying vec3 vSide; varying float vSeed;").replace("#include <begin_vertex>", `#include <begin_vertex>
      vec3 sz = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vAt = position * sz; vSide = normal; vSeed = fract(instanceMatrix[3].x * 7.31 + instanceMatrix[3].z * 3.17);`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt; varying vec3 vSide; varying float vSeed; uniform float uNight;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      if (abs(vSide.y) < .5) {
        vec2 q = vec2(abs(vSide.x) > .5 ? vAt.z : vAt.x, vAt.y - .03) / vec2(.088, .12), c = floor(q), f = fract(q);
        float w = step(.22, f.x) * step(f.x, .78) * step(.25, f.y) * step(f.y, .8) * step(0., q.y);
        float lit = step(.48, fract(sin(dot(c, vec2(12.9, 78.2)) + vSeed * 91. + vSide.x * 3.) * 4375.5));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .34, .33), w * .8 * (1. - uNight));
        totalEmissiveRadiance += vec3(1., .72, .25) * w * lit * uNight * .95; diffuseColor.rgb *= 1. - w * uNight * (1. - lit) * .6;
      }`);
  };
  return m;
}

export function city(canvas, { onFrame, still = false } = {}) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 90), night = { value: 0 }, reach = { value: 0 };
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  const sky = new THREE.HemisphereLight(0xffffff, 0xbfe3a8, 1.9), sun = new THREE.DirectionalLight(0xfff0d0, 2.3); sun.position.set(-9, 15, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 }); scene.add(sky, sun);

  /* ground: painted land, shadow catcher, and the paper plan being wiped away from the centre */
  const paint = document.createElement("canvas"); paint.width = 2048; paint.height = Math.round((2048 * H) / W); const land = new THREE.CanvasTexture(paint); land.colorSpace = THREE.SRGBColorSpace; land.anisotropy = 8;
  const plane = new THREE.PlaneGeometry(W / U, H / U).rotateX(-PI / 2), ground = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: land, transparent: true, depthWrite: false })), shade = new THREE.Mesh(plane, new THREE.ShadowMaterial({ color: 0x04331d, opacity: 0.3, depthWrite: false }));
  const hub = new THREE.Vector2(X(HUB[0]), Z(HUB[1])), pu = { uMap: { value: null }, uReach: reach, uHub: { value: hub }, uInk: { value: 0 } };
  const paper = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms: pu, transparent: true, depthWrite: false, vertexShader: "varying vec2 vUv; varying vec2 vP; void main(){ vUv = uv; vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 vUv; varying vec2 vP; uniform sampler2D uMap; uniform float uReach; uniform vec2 uHub; uniform float uInk;
      void main(){ float a = atan(vP.y - uHub.y, vP.x - uHub.x), d = distance(vP, uHub) + .22 * sin(a * 9.) + .12 * sin(a * 23. + 1.); if (d < uReach || uInk < .5) discard; vec3 c = texture2D(uMap, vUv).rgb; c = mix(c, vec3(1., .3, .2), step(d, uReach + .09) * step(.05, uReach)); gl_FragColor = vec4(c, 1.); }` }));
  new THREE.ImageLoader().load(new URL("plan.webp", import.meta.url).href, (img) => { const t = new THREE.Texture(img); t.needsUpdate = true; t.anisotropy = 8; pu.uMap.value = t; pu.uInk.value = 1; api.ready = true; });
  ground.renderOrder = 0; shade.renderOrder = 1; paper.renderOrder = 2; shade.position.y = 0.004; paper.position.y = 0.012; shade.receiveShadow = true; scene.add(ground, shade, paper);

  /* everything that stands up is an instance that grows when the wave reaches it */
  const groups = [], lam = (o) => new THREE.MeshLambertMaterial(o), far = (x, z) => hypot(x - hub.x, z - hub.y);
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), roof = new THREE.ConeGeometry(0.75, 1, 4, 1).rotateY(PI / 4).translate(0, 0.5, 0).toNonIndexed(), ball = new THREE.IcosahedronGeometry(0.5, 1).translate(0, 0.5, 0), cone = new THREE.ConeGeometry(0.5, 1, 7).translate(0, 0.5, 0).toNonIndexed(), tube = new THREE.CylinderGeometry(0.5, 0.5, 1, 20).translate(0, 0.5, 0), dome = new THREE.SphereGeometry(0.5, 18, 9, 0, 2 * PI, 0, PI / 2); roof.computeVertexNormals(); cone.computeVertexNormals();
  const bag = {}, put = (kind, x, z, sx, sy, sz, color, y = 0, turn = 0) => (bag[kind] ||= []).push({ x, z, sx, sy, sz, color, y, turn, d: far(x, z) });
  const CREAM = ["#fff6de", "#ffffff", "#ffe2cf", "#fdeeb5", "#dff3e4"], ROOF = ["#ff4b33", "#ff7a2f", "#ffc21f", "#f0569a", "#12a5a0"], pick = (a) => a[Math.floor(rnd() * a.length)];
  const clear = (x, y, r) => { if (x < 45 || y < 45 || x > W - 45 || y > H - 45) return false; for (const l of LINKS) if (toLine(x, y, l.pts) < r + 17) return false; for (const [w, ...l] of ROADS) if (toLine(x, y, l) < r + w / 2) return false; for (const [a, b, p, q] of LAKES) if (hypot((x - a) / (p + r + 8), (y - b) / (q + r + 8)) < 1) return false; return toLine(x, y, RIVER) > 60 + r && toLine(x, y, RAIL) > 12 + r; };
  const tree = (x, y, s = 1) => { const h = (0.2 + rnd() * 0.16) * s, w = h * 0.8; put("trunk", X(x), Z(y), 0.035, 0.1, 0.035, "#7a4b2a"); if (rnd() < 0.4) put("fir", X(x), Z(y), w, h * 1.5, w, pick(["#0f7f4a", "#17935a"]), 0.06); else put("ball", X(x), Z(y), w, h, w, pick(["#1b8f45", "#7fcf3a", "#0f7a43", "#ffa928"]), 0.07); };
  const cross = (x, z, y) => { put("plain", x, z, 0.2, 0.03, 0.065, "#f5331f", y); put("plain", x, z, 0.065, 0.03, 0.2, "#f5331f", y); };
  const STEP = { home: 34, flat: 46, tower: 38, market: 30, tree: 26, park: 38, care: 62, school: 70, mall: 90, hall: 88, golf: 60, farm: 60 };
  for (const [x0, y0, x1, y1, kind] of ZONES) {
    const s = STEP[kind], nx = max(1, Math.round((x1 - x0) / s)), ny = max(1, Math.round((y1 - y0) / s));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / nx + (rnd() - 0.5) * 5, y = y0 + ((j + 0.5) * (y1 - y0)) / ny + (rnd() - 0.5) * 5, a = X(x), b = Z(y), q = rnd();
      if (kind === "tree" || (kind === "golf" && q < 0.45) || (kind === "park" && (i + j) % 2)) { if (clear(x, y, 8)) tree(x, y, 1.1); continue; }
      if (kind === "golf") continue;
      if (kind === "farm") { if (i === 0 && j === 0 && clear(x, y, 16)) { put("plain", a, b, 0.24, 0.2, 0.3, "#f5331f"); put("roof", a, b, 0.28, 0.14, 0.34, "#fff6de", 0.2); } continue; }
      if (!clear(x, y, kind === "home" || kind === "market" || kind === "park" ? 13 : kind === "tower" ? 14 : 21)) { if (clear(x, y, 9)) tree(x, y); continue; }
      if (kind === "home" || kind === "park") { const w = 0.2 + rnd() * 0.05, h = 0.16 + rnd() * 0.1; put("wall", a, b, w, h, w, pick(CREAM)); put("roof", a, b, w * 1.12, 0.13, w * 1.12, pick(ROOF), h); if (q > 0.6 && clear(x + 15, y + 14, 5)) tree(x + 15, y + 14, 0.7); }
      else if (kind === "flat") { const h = 0.45 + rnd() * 0.6, w = 0.28 + rnd() * 0.06; put("wall", a, b, w, h, w, pick(CREAM)); put("plain", a, b, w * 1.08, 0.035, w * 1.08, pick(ROOF), h); if (q > 0.5) put("plain", a + 0.05, b, 0.09, 0.08, 0.09, "#fff6de", h + 0.03); }
      else if (kind === "tower") { const h = 1 + rnd() * 1.1, w = 0.24; put("wall", a, b, w, h, w, pick(CREAM)); put("wall", a, b, w * 0.66, h + 0.28, w * 0.66, "#ffffff"); put("plain", a, b, w * 0.7, 0.04, w * 0.7, pick(ROOF), h + 0.28); }
      else if (kind === "market") { const c = pick(ROOF); put("plain", a, b, 0.2, 0.12, 0.18, "#fff6de"); put("plain", a, b, 0.25, 0.04, 0.23, c, 0.12); put("plain", a, b, 0.08, 0.045, 0.235, "#ffffff", 0.12); }
      else if (kind === "care") { const h = 0.36 + rnd() * 0.22; put("wall", a, b, 0.42, h, 0.3, "#ffffff"); cross(a, b, h); }
      else if (kind === "school") { put("wall", a, b, 0.5, 0.26, 0.22, "#ffe2cf"); put("plain", a, b, 0.53, 0.04, 0.25, "#12a5a0", 0.26); put("wall", a, b, 0.13, 0.46, 0.13, "#ffffff"); put("roof", a, b, 0.15, 0.16, 0.15, "#ff4b33", 0.46); }
      else { put("wall", a, b, 0.6, 0.26, 0.44, "#ffffff"); put("plain", a, b, 0.64, 0.05, 0.48, pick(ROOF), 0.26); put("plain", a, b, 0.3, 0.1, 0.2, "#fff6de", 0.31); }
    }
  }
  for (let i = 0; i < 900; i++) { const x = 45 + rnd() * (W - 90), y = 45 + rnd() * (H - 90); if (hypot(x - 935, y - 500) > 130 && hypot(x - 1310, y - 795) > 100 && clear(x, y, 10) && !ZONES.some(([a, b, c, d]) => x > a - 8 && x < c + 8 && y > b - 8 && y < d + 8)) tree(x, y); }
  for (let i = 0; i < 46; i++) { const t = (i / 46) * 2 * PI, x = 935 + cos(t) * 118, y = 500 + sin(t) * 100; put("wall", X(x), Z(y), 0.2, 0.42, 0.2, i % 2 ? "#ffffff" : "#ff4b33"); put("plain", X(935 + cos(t) * 98), Z(500 + sin(t) * 80), 0.17, 0.2, 0.17, "#ffc21f"); }
  put("plain", X(935), Z(500), 1.3, 0.02, 0.9, "#7ddb5e"); put("plain", X(935), Z(500), 0.02, 0.024, 0.9, "#ffffff"); put("tube", X(935), Z(500), 0.26, 0.023, 0.26, "#a4ec85");
  for (let i = 0; i < 8; i++) put("roof", X(1310 + cos(i * PI / 4) * 42), Z(795 + sin(i * PI / 4) * 42), 0.22, i % 2 ? 0.3 : 0.55, 0.22, i % 2 ? "#ffc21f" : "#f0569a"); put("tube", X(1310), Z(795), 0.5, 0.2, 0.5, "#ffffff"); put("dome", X(1310), Z(795), 0.5, 0.5, 0.5, "#12a5a0", 0.2);
  put("tube", X(1240), Z(1230), 0.015, 0.4, 0.015, "#ffffff"); put("plain", X(1247), Z(1230), 0.12, 0.08, 0.01, "#ff4b33", 0.31);
  put("plain", X(1372), Z(1540), 1.15, 0.05, 0.26, "#fff6de", 0.05); put("plain", X(1104), Z(1735), 0.28, 0.05, 1.15, "#fff6de", 0.05);
  const MILLS = [[440, 60], [470, 200], [690, 250], [1540, 110], [1160, 1850], [1290, 1850]]; for (const [x, y] of MILLS) put("tube", X(x), Z(y), 0.045, 0.85, 0.045, "#ffffff");
  const geo = { wall: box, plain: box, trunk: box, roof, ball, fir: cone, tube, dome }, wall = wallMaterial({ night }), flat = lam({ color: 0xffffff }), facet = lam({ color: 0xffffff, flatShading: true }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  for (const k in bag) { const m = new THREE.InstancedMesh(geo[k], k === "wall" ? wall : k === "ball" || k === "fir" ? facet : flat, bag[k].length); m.castShadow = true; m.receiveShadow = k === "wall" || k === "plain"; m.frustumCulled = false; bag[k].forEach((o, i) => m.setColorAt(i, col.set(o.color))); scene.add(m); groups.push([m, bag[k]]); }

  /* the metro: a raised deck on pillars, one glowing strip per link */
  const DECK = 0.26, metro = new THREE.Group(), links = LINKS.map((l) => {
    const p = l.pts.map(([x, y]) => [X(x), Z(y)]), at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const len = at[at.length - 1], side = p.map((q, i) => { const a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], n = hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / n, (b[0] - a[0]) / n]; });
    const strip = (w, top, bottom) => { const pos = [], t = [], idx = []; p.forEach((q, i) => { const [sx, sz] = side[i]; for (const [s, y] of [[w, bottom], [w, top], [-w, top], [-w, bottom]]) { pos.push(q[0] + sx * s, y, q[1] + sz * s); t.push(at[i] / len); } if (i) { const a = (i - 1) * 4, b = i * 4; for (const [m, n] of top === bottom ? [[1, 2]] : [[0, 1], [1, 2], [2, 3]]) idx.push(a + m, b + m, a + n, b + m, b + n, a + n); } }); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aT", new THREE.Float32BufferAttribute(t, 1)); g.setIndex(idx); return g; };
    const dg = strip(0.085, DECK, DECK - 0.07).toNonIndexed(); dg.computeVertexNormals(); const d = new THREE.Mesh(dg, deck()); d.castShadow = true; metro.add(d);
    const u = { uA: { value: 1e3 }, uB: { value: 1e3 }, uKm: { value: l.km }, uFront: { value: -1 }, uOn: { value: 0 }, uNight: night, uLow: { value: 1 } }, glow = new THREE.Mesh(strip(0.06, DECK + 0.008, DECK + 0.008), new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide, vertexShader: "attribute float aT; varying float vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying float vT; uniform float uA, uB, uKm, uFront, uOn, uNight, uLow; void main(){ float d = min(uA + vT * uKm, uB + (1. - vT) * uKm); vec3 rail = mix(vec3(.36, .3, .27), vec3(.05, .16, .14), uNight); float lit = step(d, uFront) * uLow; vec3 c = mix(rail, vec3(1., .74, .05), lit); c = mix(c, vec3(1., .2, .12), uOn * step(d, uFront)); gl_FragColor = vec4(c, 1.); }" }));
    glow.renderOrder = 3; metro.add(glow); for (let s = 0.2; s < len; s += 0.42) { const i = at.findIndex((v) => v >= s), x = p[i][0], z = p[i][1]; put("pier", x, z, 0.05, DECK - 0.06, 0.05, "#fff6de"); } return { ...l, p, at, len, u };
  });
  function deck() { return (deck.m ||= lam({ color: PAINT.day.deck, side: THREE.DoubleSide })); }
  { const m = new THREE.InstancedMesh(box, deck(), bag.pier.length); m.frustumCulled = false; scene.add(m); groups.push([m, bag.pier]); }
  const stops = {}; for (const s in STATIONS) { const [x, y] = STATIONS[s], g = new THREE.Group(), a = new THREE.Mesh(tube, lam({ color: 0xffffff })), b = new THREE.Mesh(tube, lam({ color: 0xff4b33 })), r = s === "1" ? 0.27 : 0.17; a.scale.set(r * 2, DECK + 0.02, r * 2); b.scale.set(r * 2.3, 0.05, r * 2.3); b.position.y = DECK - 0.07; a.castShadow = true; g.add(a, b); g.position.set(X(x), 0, Z(y)); metro.add(g); stops[s] = { g, b, d: far(X(x), Z(y)), at: new THREE.Vector3(X(x), DECK + 0.02, Z(y)) }; }
  scene.add(metro);

  /* train, main-line train, cars, windmill blades */
  const carBody = new THREE.BoxGeometry(0.3, 0.15, 0.115).translate(0, 0.1, 0), glass = new THREE.BoxGeometry(0.26, 0.05, 0.12).translate(0, 0.125, 0), top = new THREE.BoxGeometry(0.28, 0.02, 0.1).translate(0, 0.182, 0);
  const coach = (c) => { const g = new THREE.Group(); g.add(new THREE.Mesh(carBody, lam({ color: c })), new THREE.Mesh(glass, new THREE.MeshLambertMaterial({ color: 0x173f3a, emissive: 0x000000 })), new THREE.Mesh(top, lam({ color: 0xffffff }))); g.scale.setScalar(1.25); scene.add(g); return g; };
  const train = [0, 1, 2].map(() => { const g = coach(0xff3d24); g.scale.setScalar(1.75); return g; }), long = [0, 1, 2, 3, 4, 5, 6].map((i) => coach(i ? 0xffc21f : 0x12a5a0)), railPts = []; for (let i = 1; i < RAIL.length - 1; i++) { const a = i === 1 ? RAIL[0] : RAIL[i - 1].map((v, k) => (v + RAIL[i][k]) / 2), c = i === RAIL.length - 2 ? RAIL[i + 1] : RAIL[i + 1].map((v, k) => (v + RAIL[i][k]) / 2); for (let k = 0; k < 12; k++) { const t = k / 12, m = 1 - t; railPts.push([0, 1].map((j) => m * m * a[j] + 2 * m * t * RAIL[i][j] + t * t * c[j])); } }
  const path = (pts) => { const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, at, len: at[at.length - 1] }; }, along = (p, s) => { s = clamp(s, 0, p.len); let lo = 0, hi = p.at.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p.at[m] <= s) lo = m; else hi = m; } const t = (s - p.at[lo]) / (p.at[hi] - p.at[lo] || 1), a = p.pts[lo], b = p.pts[hi]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const rail = path(railPts.map(([x, y]) => [X(x), Z(y)])), seat = (g, p, s, y) => { const a = along(p, s + 0.1), b = along(p, s - 0.1), c = along(p, s); g.position.set(c[0], y, c[1]); if (hypot(a[0] - b[0], a[1] - b[1]) > 0.02) g.rotation.y = Math.atan2(-(a[1] - b[1]), a[0] - b[0]); };
  const streets = ROADS.filter((r) => r[0] > 18).map(([, ...l]) => path(l.map(([x, y]) => [X(x), Z(y)]))), motors = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.055, 0.055).translate(0, 0.04, 0), flat, 70), drive = Array.from({ length: 70 }, () => ({ p: streets[Math.floor(rnd() * streets.length)], s: rnd() * 9, v: 0.25 + rnd() * 0.3, way: rnd() < 0.5 ? 1 : -1 })); drive.forEach((_, i) => motors.setColorAt(i, col.set(pick([...ROOF, "#ffffff"])))); motors.frustumCulled = false; scene.add(motors);
  const blades = MILLS.map(([x, y]) => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(box, lam({ color: 0xffffff })); b.scale.set(0.045, 0.36, 0.012); b.rotation.z = (i * 2 * PI) / 3; g.add(b); } g.position.set(X(x), 0.84, Z(y) + 0.04); g.rotation.y = 0.5; scene.add(g); return g; });

  /* state */
  let vw = 1, vh = 1, region = [0, 0, 1, 1], narrow = false, target = still ? 1 : 0, wave = target, view = target, built = -1, turn = 0, here = 1, trip = null, clock = 0, shown = 0, skip = 0, sharp = 1.6, slow = 0, pace = 0;
  function grow() {
    const R = wave * 15.5 - 1.2; reach.value = wave <= 0.001 ? -1 : wave >= 1 ? 99 : R;
    for (const [m, list] of groups) { list.forEach((o, i) => { const k = pop((R - o.d) / 1.5 + 0.4); V.set(o.x, o.y * k, o.z); S.set(o.sx, max(1e-4, o.sy * k), o.sz); Q.setFromAxisAngle(UP, o.turn); m.setMatrixAt(i, M.compose(V, Q, S)); }); m.instanceMatrix.needsUpdate = true; m.visible = wave > 0.001; }
    for (const s in stops) { const k = pop((R - stops[s].d) / 1.5 + 0.4); stops[s].g.scale.y = max(1e-4, k); stops[s].g.visible = k > 0; } metro.scale.y = max(1e-4, pop(wave * 2.2)); metro.visible = wave > 0.02;
    for (const g of [...train, ...long, ...blades, motors]) g.visible = wave > 0.75; if (wave === target || ++skip % 3 === 0) gl.shadowMap.needsUpdate = true; built = wave;
  }
  const right = new THREE.Vector3(), up = new THREE.Vector3(), dir = new THREE.Vector3();
  function aim() {
    const k = ease(view), az = k * ((narrow ? -0.22 : -0.62) + turn), el = 1.555 + ((narrow ? 0.82 : 0.74) - 1.555) * k; dir.set(sin(az) * cos(el), sin(el), cos(az) * cos(el)); cam.position.copy(dir).multiplyScalar(40); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    right.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1); const bw = (abs(right.x) * W + abs(right.z) * H) / U, bh = (abs(up.x) * W + abs(up.z) * H) / U, [x0, y0, x1, y1] = region, ppu = min((x1 - x0) / bw, (y1 - y0) / bh) * (1 + 0.06 * k), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    cam.left = -cx / ppu; cam.right = (vw - cx) / ppu; cam.top = cy / ppu; cam.bottom = -(vh - cy) / ppu; cam.updateProjectionMatrix(); api.ppu = ppu;
  }
  const spot = new THREE.Vector3();
  const api = {
    ready: false, ppu: 1, train: () => here,
    size(w, h, box, slim) { vw = w; vh = h; region = box; narrow = slim; gl.setPixelRatio(min(devicePixelRatio || 1, sharp)); gl.setSize(w, h, false); shown = 0; },
    theme(dark) { night.value = dark ? 1 : 0; const p = dark ? PAINT.night : PAINT.day; paintGround(paint, p); land.needsUpdate = true; deck().color.set(p.deck); sky.intensity = dark ? 0.55 : 1.9; sky.color.set(dark ? 0x9fd8d0 : 0xffffff); sun.intensity = dark ? 0.5 : 2.3; sun.color.set(dark ? 0xa8e0ff : 0xfff0d0); shade.material.opacity = dark ? 0.45 : 0.3; for (const g of [...train, ...long]) g.children[1].material.emissive.set(dark ? 0xffb83d : 0); shown = 0; },
    build(on) { target = on ? 1 : 0; }, get built() { return target === 1; }, turn(d) { turn = clamp(turn + d, -0.7, 0.75); shown = 0; },
    where(s) { spot.copy(stops[s].at); spot.y *= view; spot.project(cam); return [((spot.x + 1) / 2) * vw, ((1 - spot.y) / 2) * vh]; },
    /** Spread out from the train in order of distance, then ride the shortest way. */
    go(to, done) {
      if (trip || to === here) return null; const r = dijkstra(here, to), full = dijkstra(here).km; links.forEach((l) => { l.u.uA.value = l.a in full ? full[l.a] : 1e3; l.u.uB.value = full[l.b]; l.u.uFront.value = -1; l.u.uOn.value = 0; l.u.uLow.value = 1; });
      const pts = []; for (const { from, link } of r.route) { const p = links.find((l) => l.a === link.a && l.b === link.b).p, q = from === link.a ? p : [...p].reverse(); pts.push(...(pts.length ? q.slice(1) : q)); }
      trip = { r, to, km: r.km[to], front: 0, p: path(pts), s: 0, v: 0, done, seen: 0 }; return r;
    },
    onSettle: null,
    draw(now) {
      const gap = now - clock, dt = clamp(gap / 1000, 0, 0.1); clock = now;
      if (gap < 250 && !document.hidden) { pace += (gap - pace) * 0.08; slow = pace > 27 ? slow + 1 : 0; if (slow > 40 && sharp > 1) { sharp -= 0.3; slow = 0; api.size(vw, vh, region, narrow); } }
      let busy = now - shown > 1000;
      if (api.ready && wave !== target) { wave = target > wave ? min(1, wave + dt / 2.6) : max(0, wave - dt / 1.1); busy = true; } if (abs(view - wave) > 0.001) { view += clamp(wave - view, -dt, dt) || 0; busy = true; } if (built !== wave) grow();
      if (trip) {
        const t = trip; busy = true;
        if (t.front < t.km) { t.front = min(t.km, t.front + dt * max(7, t.km / 1.7)); links.forEach((l) => (l.u.uFront.value = t.front)); while (t.seen < t.r.order.length && t.r.km[t.r.order[t.seen]] <= t.front + 1e-6) api.onSettle?.(t.r.order[t.seen], t.seen++); if (t.front >= t.km) for (const q of t.r.route) links.find((l) => l.a === q.link.a && l.b === q.link.b).u.uOn.value = 1; }
        else { for (const l of links) l.u.uLow.value = max(0, l.u.uLow.value - dt * 1.5); const left = t.p.len - t.s; t.v = min(t.v + dt * 5, 4.6, Math.sqrt(2 * 5 * left) + 0.12); t.s = min(t.p.len, t.s + t.v * dt); if (t.s >= t.p.len - 0.004) { here = t.to; api.last = t; trip = null; t.done?.(t.r); } }
      }
      const t = trip || api.last; train.forEach((g, i) => { if (t) seat(g, t.p, clamp(t.s - i * 0.56, i === 0 ? 0 : 0.02 * (2 - i), t.p.len), DECK); else { const l = links[3].p; g.position.set(stops[1].at.x + 0.56 * (1 - i), DECK, stops[1].at.z); } });
      if (wave > 0.75) { const s = still ? 8 : ((now / 1000) * 0.9) % (rail.len + 9); long.forEach((g, i) => { const q = s - i * 0.41; seat(g, rail, q, 0.02); g.visible = q > 0.7 && q < rail.len - 0.7; }); drive.forEach((d, i) => { if (!still) d.s += d.v * dt; if (d.s > d.p.len) d.s = 0; const q = d.way > 0 ? d.s : d.p.len - d.s, a = along(d.p, q - 0.05), b = along(d.p, q + 0.05), l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; V.set((a[0] + b[0]) / 2 + nx * 0.055 * d.way, 0.01, (a[1] + b[1]) / 2 + nz * 0.055 * d.way); Q.setFromAxisAngle(UP, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); S.setScalar(1); motors.setMatrixAt(i, M.compose(V, Q, S)); }); motors.instanceMatrix.needsUpdate = true; if (!still) { blades.forEach((g, i) => (g.rotation.z = now / 900 + i)); busy = true; } }
      if (busy || !shown) { shown = now; aim(); gl.render(scene, cam); onFrame?.(view); }
    },
  };
  api.last = null; return api;
}
