// The illustrated map on the homepage. Streets, borders, water and the eruv are
// drawn at true scale. Each place gets a small drawing near its address, with a
// line back to the exact spot when the drawing has to step aside.
(() => {
const stage = document.querySelector(".imap-stage");
if (!stage || !window.mapDrawing) return;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const $ = (s, el = stage) => el.querySelector(s);
const make = (html) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const safe = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function loadMap(D) {
  const RAD = Math.PI / 180;
  const [LON0, LAT0] = D.origin;
  const SCALE = 6378137 * Math.cos(LAT0 * RAD);
  const north = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2));
  const project = (lat, lng) => [SCALE * (lng - LON0) * RAD, SCALE * (north(lat) - north(LAT0))];
  const unroll = (list) => {
    const out = new Float32Array(list.length);
    for (let i = 0, x = 0, y = 0; i < list.length; i += 2) {
      out[i] = x += list[i];
      out[i + 1] = y += list[i + 1];
    }
    return out;
  };
  const path = (lists, close = true) => {
    const p = new Path2D();
    for (const l of lists) {
      p.moveTo(l[0], l[1]);
      for (let i = 2; i < l.length; i += 2) p.lineTo(l[i], l[i + 1]);
      if (close) p.closePath();
    }
    return p;
  };
  const inside = (lists, x, y) => {
    let hit = false;
    for (const l of lists)
      for (let i = 0, j = l.length - 2; i < l.length; j = i, i += 2)
        if (l[i + 1] > y !== l[j + 1] > y && x < ((l[j] - l[i]) * (y - l[i + 1])) / (l[j + 1] - l[i + 1]) + l[i]) hit = !hit;
    return hit;
  };

  // Streets are stored as corners and the bends between them.
  const bytes = Uint8Array.from(atob(D.streets.data), (c) => c.charCodeAt(0));
  let at = 0;
  const take = () => {
    let v = 0, shift = 1, b;
    do {
      b = bytes[at++];
      v += (b & 127) * shift;
      shift *= 128;
    } while (b > 127);
    return v % 2 ? -(v + 1) / 2 : v / 2;
  };
  const NX = [], NY = [];
  for (let i = 0, x = 0, y = 0; i < D.streets.nodes; i++) {
    NX.push((x += take()));
    NY.push((y += take()));
  }
  const minor = new Path2D(), major = new Path2D(), freeway = new Path2D();
  for (let e = 0, a = 0; e < D.streets.edges; e++) {
    a += take();
    const b = a + take(), tier = take() % 5, inner = take();
    const road = tier === 0 ? minor : tier === 2 ? freeway : tier === 4 ? null : major;
    let x = NX[a], y = NY[a];
    road?.moveTo(x, y);
    for (let i = 0; i <= inner; i++) {
      x = i < inner ? x + take() : NX[b];
      y = i < inner ? y + take() : NY[b];
      road?.lineTo(x, y);
    }
  }
  const regions = D.regions.map((r) => {
    const lists = r.rings.map(unroll);
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const l of lists)
      for (let i = 0; i < l.length; i += 2) {
        box[0] = Math.min(box[0], l[i]);
        box[1] = Math.min(box[1], l[i + 1]);
        box[2] = Math.max(box[2], l[i]);
        box[3] = Math.max(box[3], l[i + 1]);
      }
    return { name: r.name, kind: r.kind, tint: r.tint, lists, path: path(lists), box };
  });
  const order = { hood: 0, village: 1, town: 2 };
  const stack = [...regions].sort((a, b) => order[a.kind] - order[b.kind]);
  const regionAt = (x, y) =>
    stack.find((r) => x > r.box[0] && x < r.box[2] && y > r.box[1] && y < r.box[3] && inside(r.lists, x, y));
  const lakes = D.water.map(unroll);
  const eruv = unroll(D.eruv);
  const relief = new Image();
  relief.src = "maps/syracuse-relief.webp";
  return {
    frame: D.frame, project, regions, regionAt, relief,
    eruv, eruvPath: path([eruv]), inEruv: (x, y) => inside([eruv], x, y), lakes: path(lakes),
    streams: path(D.streams.map(unroll), false), parks: path(D.parks.map(unroll)),
    minor, major, freeway,
  };
}

function camera() {
  const v = { x: 0, y: 0, k: 0.04, W: 0, H: 0, R: 1 };
  v.sx = (x) => v.W / 2 + (x - v.x) * v.k;
  v.sy = (y) => v.H / 2 - (y - v.y) * v.k;
  v.wx = (x) => (x - v.W / 2) / v.k + v.x;
  v.wy = (y) => (v.H / 2 - y) / v.k + v.y;
  v.world = (c) => c.setTransform(v.k * v.R, 0, 0, -v.k * v.R, (v.W / 2 - v.x * v.k) * v.R, (v.H / 2 + v.y * v.k) * v.R);
  v.screen = (c) => c.setTransform(v.R, 0, 0, v.R, 0, 0);
  v.measure = () => {
    v.W = stage.clientWidth;
    v.H = stage.clientHeight;
    v.R = Math.min(devicePixelRatio || 1, 2);
    for (const c of stage.querySelectorAll("canvas")) {
      c.width = v.W * v.R;
      c.height = v.H * v.R;
    }
  };
  return v;
}

const TINTS = ["#b3c58d", "#e8b765", "#dd9079", "#86b3b5", "#b29bbf", "#e6cf72"];
function paintGround(c, v, map, o = {}) {
  o = { land: "#f3eddc", park: "#cfdcb0", water: "#9fcfd2", road: "#7d6a4c", freeway: "#b4602c", border: "#4d5f49", hood: 0.42, town: 0.2, relief: 0.75, streets: 0.3, ...o };
  v.screen(c);
  c.globalAlpha = 1;
  c.fillStyle = o.land;
  c.fillRect(0, 0, v.W, v.H);
  v.world(c);
  c.lineJoin = c.lineCap = "round";
  c.fillStyle = o.park;
  c.fill(map.parks);
  for (const r of map.regions) {
    const s = r.kind === "town" ? o.town : o.hood;
    c.fillStyle = c.strokeStyle = TINTS[r.tint];
    c.globalAlpha = s * 0.7;
    c.fill(r.path);
    c.save();
    c.clip(r.path);
    c.globalAlpha = s * 0.8;
    c.lineWidth = (r.kind === "town" ? 22 : 12) / v.k;
    c.stroke(r.path);
    c.restore();
  }
  c.globalAlpha = 1;
  c.fillStyle = c.strokeStyle = o.water;
  c.fill(map.lakes);
  c.lineWidth = 0.8 / v.k;
  c.stroke(map.streams);
  if (o.relief && map.relief.naturalWidth) {
    const f = map.frame;
    c.save();
    c.globalCompositeOperation = "multiply";
    c.globalAlpha = o.relief;
    c.scale(1, -1);
    c.drawImage(map.relief, f[0], -f[3], f[2] - f[0], f[3] - f[1]);
    c.restore();
  }
  if (o.streets) {
    c.strokeStyle = o.road;
    c.globalAlpha = o.streets;
    c.lineWidth = 0.5 / v.k;
    c.stroke(map.minor);
    c.globalAlpha = Math.min(1, o.streets * 1.9);
    c.lineWidth = 1.1 / v.k;
    c.stroke(map.major);
  }
  if (o.freeway) {
    c.strokeStyle = o.freeway;
    c.globalAlpha = o.freewayAlpha ?? 0.75;
    c.lineWidth = 2 / v.k;
    c.stroke(map.freeway);
  }
  c.globalAlpha = 1;
  paintBorders(c, v, map, o.border);
}
function paintBorders(c, v, map, color, alpha = 1) {
  v.world(c);
  c.strokeStyle = color;
  for (const r of map.regions) {
    c.globalAlpha = alpha * (r.kind === "town" ? 0.55 : 0.75);
    c.lineWidth = (r.kind === "town" ? 1.2 : 1) / v.k;
    c.setLineDash(r.kind === "town" ? [7 / v.k, 4 / v.k] : []);
    c.stroke(r.path);
  }
  c.setLineDash([]);
  c.globalAlpha = 1;
}
function paintEruv(c, v, map, { line = "#b0431b", halo = "#fff8e6", fill = "#ffc65c55", width = 3.4 } = {}) {
  v.world(c);
  c.lineJoin = "round";
  if (fill) {
    c.fillStyle = fill;
    c.fill(map.eruvPath);
  }
  c.strokeStyle = halo;
  c.lineWidth = (width + 4) / v.k;
  c.stroke(map.eruvPath);
  c.strokeStyle = line;
  c.lineWidth = width / v.k;
  c.stroke(map.eruvPath);
}

// Give every box the free spot closest to its own, then trade spots wherever
// that shortens the trip. item: { ax, ay, w, h, first }. Writes x and y.
const SPIRAL = [];
for (let x = -58; x <= 58; x++) for (let y = -58; y <= 58; y++) SPIRAL.push([x * 6, y * 6, Math.hypot(x, y) * 6]);
SPIRAL.sort((a, b) => a[2] - b[2]);
function pack(items, bounds, walls = []) {
  const [L, T, R, B] = bounds;
  const hits = (x, y, p, q) => Math.abs(x - q.x) < (p.w + q.w) / 2 && Math.abs(y - q.y) < (p.h + q.h) / 2;
  const open = (x, y, p, skip) =>
    x - p.w / 2 >= L && x + p.w / 2 <= R && y - p.h / 2 >= T && y + p.h / 2 <= B &&
    !walls.some((b) => x + p.w / 2 > b[0] && x - p.w / 2 < b[2] && y + p.h / 2 > b[1] && y - p.h / 2 < b[3]) &&
    !items.some((q) => q !== p && q !== skip && q.x !== undefined && hits(x, y, p, q));
  const away = (p, x = p.x, y = p.y) => (x - p.ax) ** 2 + (y - p.ay) ** 2;
  const settle = (p) => {
    const cx = clamp(p.ax, L + p.w / 2, R - p.w / 2),
      cy = clamp(p.ay, T + p.h / 2, B - p.h / 2);
    for (const [dx, dy] of SPIRAL) if (open(cx + dx, cy + dy, p) && (!p.keep || p.keep(cx + dx, cy + dy))) return [cx + dx, cy + dy];
    for (const [dx, dy] of SPIRAL) if (open(cx + dx, cy + dy, p)) return [cx + dx, cy + dy];
    return [cx, cy];
  };
  for (const p of items) p.x = p.y = undefined;
  // Crowded boxes choose first.
  const crowd = (p) => items.reduce((n, q) => n + 1 / (1 + Math.hypot(p.ax - q.ax, p.ay - q.ay) / 60), 0);
  const line = [...items].sort((a, b) => (b.first || 0) - (a.first || 0) || crowd(b) - crowd(a));
  for (const p of line) [p.x, p.y] = settle(p);
  for (let round = 0; round < 8; round++) {
    let better = false;
    for (const p of line) {
      if (p.first) continue;
      const [x, y] = settle(p);
      if (away(p, x, y) < away(p) - 4) (p.x = x), (p.y = y), (better = true);
    }
    for (const p of line)
      for (const q of line) {
        if (p === q || p.first || q.first) continue;
        if (away(p, q.x, q.y) + away(q, p.x, p.y) >= away(p) + away(q) - 9) continue;
        if ((p.keep && !p.keep(q.x, q.y)) || (q.keep && !q.keep(p.x, p.y))) continue;
        if (!open(q.x, q.y, p, q) || !open(p.x, p.y, q, p) || (hits(q.x, q.y, p, { ...q, x: p.x, y: p.y }))) continue;
        [p.x, p.y, q.x, q.y] = [q.x, q.y, p.x, p.y];
        better = true;
      }
    if (!better) break;
  }
}

const TOWNS = [
  ["Liverpool", 43.1165, -76.222], ["Camillus", 43.0315, -76.29], ["DeWitt", 43.0655, -76.0475],
  ["Fayetteville", 43.0322, -75.9955], ["Manlius", 42.9965, -75.972], ["Jamesville", 42.988, -76.0725],
];
function start(D) {
const section = stage.closest(".imap");
const districts = JSON.parse(section.querySelector("[data-districts]")?.textContent || "null");
const picker = document.querySelector(".school-tools select");
let selected = null;
if (districts) {
  D = { ...D, regions: districts.map((d,i) => ({...d, kind:"district", tint:i % TINTS.length})) };
}
const listed = JSON.parse(section.querySelector("[data-places]").textContent)
  .filter(p => !districts || !["jd", "fm", "wg"].includes(p.id));
const areas = JSON.parse(section.querySelector("[data-areas]").textContent);
const params = new URLSearchParams(location.search);
const near = areas.find((area) => area.id === params.get("near"));
const map = loadMap(D), [ground, over] = stage.querySelectorAll("canvas");
const g = ground.getContext("2d"), c = over.getContext("2d"), v = camera();
const small = () => v.W < 740;
const info = $(".imap-info");
// The part of the map shown first, in metres: the city, the eruv, DeWitt and Fayetteville.
const HOME = { x: 1616, y: 220, w: 17000, h: 12700 };
const startView = near
  ? { center: map.project(near.lat, near.lng), level: 2 }
  : params.has("eruv")
    ? { center: map.project(43.035, -76.096), level: 2 }
    : section.hasAttribute("data-overview")
      ? { center: map.project(43.044, -76.15), level: 0 }
      : { center: [HOME.x, HOME.y], level: 1 };
let level = startView.level, hood = null, open = null, dirty = true, saved = [];

function makePlace(p) {
  const [mx, my] = p.point || map.project(p.lat, p.lng);
  const el = make(`<button type="button" class="imap-place" aria-label="${safe(p.title)}"><span class="art">${window.mapDrawing(p.id)}</span><span class="name">${safe(p.name)}</span></button>`);
  if (p.point) el.classList.add("campus");
  stage.append(el);
  return { ...p, el, mx, my, region: map.regionAt(mx, my) };
}
const landmarks = listed.map(makePlace);
let places = landmarks;
const townLabels = districts ? districts.map(d => ({
  name:d.name, at:d.center, cls:"district",
})) : [
  ...TOWNS.map(([name, lat, lng]) => ({ name, at: name === "Liverpool" ? map.project(43.1075, -76.2) : map.project(lat, lng) })),
  { name: "Syracuse", at: map.project(43.0815, -76.128), cls: "city" },
];
const labels = [
  ...townLabels,
  { name: "The eruv", at: map.project(43.0225, -76.1175), cls: "eruv" },
].map((l) => {
  const el = make(`<div class="imap-town ${l.cls || ""}">${l.cls === "eruv" ? '<button type="button">The eruv</button>' : `<span>${l.name}</span>`}</div>`);
  if (l.cls === "district") {
    const button = make('<button type="button"></button>');
    button.textContent = l.name;
    button.onclick = () => selectDistrict(l.name);
    el.replaceChildren(button);
  }
  stage.append(el);
  return { ...l, el };
});
const chip = make('<div class="imap-hood" hidden></div>');
stage.append(chip);
const spread = [0, 1].map((n) => {
  const all = places.map((p) => (n ? p.my : p.mx));
  if (districts) for (const d of districts) all.push(d.center[n]);
  return [Math.min(...all), Math.max(...all)];
});

// Shuffle the drawings until lines are short, nothing crosses and the eruv shows.
function tidy(items, [L, T, R, B], walls, border, steps = 220000, seed = 7) {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const movers = items.filter((i) => i.p), n = items.length, m = border.length;
  const set = (p, x, y) => {
    p.x = x; p.y = y; p.cy = y - p.h / 2 + p.s / 2;
    p.far = p.p ? Math.hypot(p.tx - x, p.ty - p.cy) : 0;
    p.led = p.far > p.s * 0.6;
  };
  const open = (x, y, p, skip) => {
    const w = p.w / 2, h = p.h / 2;
    if (x - w < L || x + w > R || y - h < T || y + h > B) return false;
    for (const b of walls) if (x + w > b[0] && x - w < b[2] && y + h > b[1] && y - h < b[3]) return false;
    for (let i = 0; i < n; i++) {
      const q = items[i];
      if (q !== p && q !== skip && Math.abs(x - q.x) < w + q.w / 2 && Math.abs(y - q.y) < h + q.h / 2) return false;
    }
    return true;
  };
  const side = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const cross = (p, q) =>
    side(p.tx, p.ty, p.x, p.cy, q.tx, q.ty) * side(p.tx, p.ty, p.x, p.cy, q.x, q.cy) < 0 &&
    side(q.tx, q.ty, q.x, q.cy, p.tx, p.ty) * side(q.tx, q.ty, q.x, q.cy, p.x, p.cy) < 0;
  // Does the line from p's address to its drawing pass over this box?
  const over = (p, x0, y0, x1, y1) => {
    const dx = p.x - p.tx || 1e-6, dy = p.cy - p.ty || 1e-6;
    const a = (x0 - p.tx) / dx, b = (x1 - p.tx) / dx, c = (y0 - p.ty) / dy, d = (y1 - p.ty) / dy;
    return Math.max(0, Math.min(a, b), Math.min(c, d)) < Math.min(1, Math.max(a, b), Math.max(c, d));
  };
  const through = (p, q) => over(p, q.x - q.w / 2 + 3, q.y - q.h / 2 + 3, q.x + q.w / 2 - 3, q.y + q.h / 2 - 3);
  const cost = (p) => {
    let sum = p.far + (p.far * p.far) / 150 + (p.keep(p.x, p.y) ? 0 : 60);
    const w = p.w / 2, h = p.h / 2;
    for (let i = 0; i < m; i++) if (Math.abs(border[i][0] - p.x) < w && Math.abs(border[i][1] - p.y) < h) sum += 9;
    if (p.led) for (const b of walls) if (over(p, b[0], b[1], b[2], b[3])) sum += 120;
    for (let i = 0; i < n; i++) {
      const q = items[i];
      if (q === p) continue;
      if (p.led && through(p, q)) sum += 60;
      if (!q.p) continue;
      if (Math.abs(q.tx - p.x) < w && Math.abs(q.ty - p.y) < h) sum += 12;
      if (!q.led) continue;
      if (through(q, p)) sum += 60;
      if (p.led && Math.abs(p.tx - q.tx) + Math.abs(p.ty - q.ty) > 5 && cross(p, q)) sum += 90;
    }
    return sum;
  };
  for (const p of items) set(p, p.x, p.y);
  for (let i = 0; i < steps; i++) {
    const heat = 70 * (1 - i / steps) ** 2 + 0.3, p = movers[(rnd() * movers.length) | 0], x = p.x, y = p.y, kind = rnd();
    if (kind < 0.2) {
      const q = movers[(rnd() * movers.length) | 0], u = q.x, w = q.y;
      if (q === p || !open(u, w, p, q)) continue;
      const was = cost(p) + cost(q);
      set(p, u, w);
      if (!open(x, y, q)) { set(p, x, y); continue; }
      set(q, x, y);
      if (cost(p) + cost(q) - was > -heat * Math.log(rnd())) { set(p, x, y); set(q, u, w); }
      continue;
    }
    const near = kind < 0.6, a = rnd() * 6.283, d = Math.sqrt(rnd()) * (near ? 3 + heat : 160);
    const nx = (near ? x : p.tx) + Math.cos(a) * d, ny = (near ? y : p.ty + p.h / 2 - p.s / 2) + Math.sin(a) * d;
    if (!open(nx, ny, p)) continue;
    const was = cost(p);
    set(p, nx, ny);
    if (cost(p) - was > -heat * Math.log(rnd())) set(p, x, y);
  }
}

// How close the camera sits at each of the three zoom levels.
function scale(n) {
  if (selected) {
    const [left,bottom,right,top] = selected.bounds;
    const fit = Math.min((v.W-100)/(right-left), (v.H-136)/(top-bottom), .115);
    return fit * [0.65,1,1.65][n];
  }
  if (districts) return Math.min(v.W / 28000, v.H / 18000) * [0.55, 1, 2][n];
  const f = map.frame, cover = Math.max(v.W / (f[2] - f[0]), v.H / (f[3] - f[1]));
  const home = Math.max(cover, Math.sqrt((v.W * v.H) / (HOME.w * HOME.h)) * (small() ? 1.15 : 1));
  const all = Math.min(v.W / (spread[0][1] - spread[0][0] + 2500), v.H / (spread[1][1] - spread[1][0] + 2500));
  return [Math.max(cover, Math.min(all, home / 1.45)), home, home * 1.8][n];
}

// Positions are worked out once per zoom level, over the whole map, so that
// dragging only slides them. Units are screen pixels measured from the map's origin.
function layout() {
  const k = v.k;
  const s = small() ? [26, 32, 44][level] : clamp(v.W / 30, 40, 60) * [0.85, 1, 1.2][level];
  const w = small() && level < 2 ? s : Math.max(s, 82);
  stage.classList.toggle("close", level === 2);
  const items = [];
  for (const p of places) {
    p.el.style.setProperty("--s", s + "px");
    p.el.style.setProperty("--w", w + "px");
    const name = p.el.querySelector(".name");
    const h = s + (name.offsetHeight || 0);
    const tw = Math.max(s, Math.min(w, name.scrollWidth || s));
    const tx = p.mx * k, ty = -p.my * k;
    p.box = { p, s, tx, ty, ax: tx, ay: ty - h * 0.32, w: tw + (small() ? 1 : 5), h: h + (small() ? 1 : 4) };
    items.push(p.box);
  }
  for (const l of labels) {
    l.el.hidden = false;
    const el = l.el.firstElementChild;
    l.box = { ax: l.at[0] * k, ay: -l.at[1] * k, w: el.offsetWidth + 10, h: el.offsetHeight + 4, first: 1 };
    items.push(l.box);
  }
  if (districts) {
    // Pack only illustrated places; district names are anchored inside their boundaries.
    const bounds = [spread[0][0]*k-400,-spread[1][1]*k-400,spread[0][1]*k+400,-spread[1][0]*k+400];
    const fixed = [];
    const priority = l => l.cls === "eruv" || ["Jamesville-DeWitt", "Fayetteville-Manlius", "Syracuse City"].includes(l.name);
    for (const l of [...labels].sort((a,b) => priority(b)-priority(a))) {
      const b = l.box;
      b.x = b.ax; b.y = b.ay;
      l.el.hidden = l.cls === "district" && (Boolean(selected) ||
        fixed.some(q => Math.abs(q.x-b.x)<(q.w+b.w)/2 && Math.abs(q.y-b.y)<(q.h+b.h)/2));
      if (!l.el.hidden) fixed.push(b);
      b.hidden = l.el.hidden;
    }
    pack(places.map(p=>p.box), bounds, fixed.map(b=>[b.x-b.w/2,b.y-b.h/2,b.x+b.w/2,b.y+b.h/2]));
    return items;
  }
  const bounds = [spread[0][0] * k - 260, -spread[1][1] * k - 260, spread[0][1] * k + 260, -spread[1][0] * k + 260];
  // The eruv on a coarse grid, so asking "inside?" a million times stays quick.
  const gw = Math.ceil((bounds[2] - bounds[0]) / 6) + 2, gh = Math.ceil((bounds[3] - bounds[1]) / 6) + 2;
  const cells = new Uint8Array(gw * gh);
  for (let i = 0; i < cells.length; i++) cells[i] = map.inEruv((bounds[0] + (i % gw) * 6) / k, -(bounds[1] + Math.floor(i / gw) * 6) / k);
  const inside = (x, y) => cells[clamp(Math.round((y - bounds[1]) / 6), 0, gh - 1) * gw + clamp(Math.round((x - bounds[0]) / 6), 0, gw - 1)] === 1;
  // Stay on the true side of the eruv.
  for (const p of places) {
    const within = map.inEruv(p.mx, p.my);
    p.box.keep = (x, y) => inside(x, y - 8) === within;
  }
  pack(items, bounds);
  const line = [];
  for (let i = 0; i < map.eruv.length; i += 2) {
    const [x, y, u, t] = [0, 1, 2, 3].map((n) => map.eruv[(i + n) % map.eruv.length] * (n % 2 ? -k : k)), far = Math.hypot(u - x, t - y);
    for (let d = 0; d < far; d += 11) line.push([mix(x, u, d / far), mix(y, t, d / far)]);
  }
  tidy(items, bounds, [], line);
  return items.map((i) => ({ x: i.x, y: i.y, w: i.w, h: i.h, s: i.s }));
}
function arrange() {
  if (saved[level]) {
    stage.classList.toggle("close", level === 2);
    places.forEach((p, i) => {
      const { s } = saved[level][i];
      p.el.style.setProperty("--s", s + "px");
      p.el.style.setProperty("--w", (small() && level < 2 ? s : Math.max(s, 82)) + "px");
    });
  } else saved[level] = layout();
  [...places, ...labels].forEach((q, i) => (q.box = saved[level][i]));
  if (districts) for (const l of labels) l.el.hidden = l.box.hidden;
  stage.querySelectorAll("[data-z]").forEach((b) => (b.disabled = level + +b.dataset.z < 0 || level + +b.dataset.z > 2));
}
// Keep the middle of the view among the places.
function hold() {
  if (districts) {
    v.x = clamp(v.x, ...spread[0]);
    v.y = clamp(v.y, ...spread[1]);
    return;
  }
  const f = map.frame;
  [v.x, v.y] = [v.x, v.y].map((at, n) => {
    const half = (n ? v.H : v.W) / 2 / v.k;
    return clamp(clamp(at, ...spread[n]), f[n] + half, f[n + 2] - half);
  });
}
const at = (q) => [v.sx(0) + q.box.x, v.sy(0) + q.box.y];
function paint() {
  dirty = false;
  paintGround(g, v, map, { streets: 0.2, relief: 0.3, land: "#f6eed6", hood: 0.5, town: 0.24 });
  paintEruv(g, v, map, { width: small() ? 3 : 4.4, fill: "#ffc34a66" });
  v.screen(c);
  c.clearRect(0, 0, v.W, v.H);
  if (selected) {
    v.world(c);
    c.fillStyle = "#50985c32";
    c.fill(selected.region.path, "evenodd");
    c.strokeStyle = "#123b31";
    c.lineWidth = 3 / v.k;
    c.stroke(selected.region.path);
    v.screen(c);
  }
  if (hood) {
    v.world(c);
    c.fillStyle = "#ffffff70";
    c.fill(hood.path);
    c.strokeStyle = "#123b31";
    c.lineWidth = 3.4 / v.k;
    c.lineJoin = "round";
    c.stroke(hood.path);
    v.screen(c);
  }
  // A line back to the real address when a drawing had to step aside.
  for (const p of places) {
    const x = v.sx(p.mx), y = v.sy(p.my), [bx, top] = at(p), by = top - p.box.h / 2 + p.box.s / 2;
    p.el.style.transform = `translate(${bx.toFixed(1)}px,${(top - p.box.h / 2).toFixed(1)}px)`;
    if (Math.hypot(x - bx, y - by) < p.box.s * 0.6) continue;
    c.strokeStyle = "#fffaf0";
    c.lineWidth = 3.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.stroke();
    c.strokeStyle = "#1c3a35";
    c.lineWidth = 1.2;
    c.stroke();
    c.beginPath(); c.arc(x, y, 3, 0, 7); c.fillStyle = "#1c3a35"; c.fill();
  }
  for (const l of labels) l.el.style.transform = `translate(${at(l).map((n) => n.toFixed(1) + "px").join(",")})`;
}
const wake = () => { if (!dirty) { dirty = true; requestAnimationFrame(paint); } };

function setHood(r) {
  if (r === hood) return;
  hood = r;
  for (const p of places) p.el.classList.toggle("near", !!r && p.region === r);
  stage.classList.toggle("busy", !!r && places.some((p) => p.region === r));
  const named = r && labels.some((l) => !l.el.hidden && l.name === r.name);
  chip.hidden = !r || named;
  if (r && !named) {
    chip.textContent = (r.kind === "town" ? "Town of " : "") + r.name;
    const x = clamp(v.sx((r.box[0] + r.box[2]) / 2), 70, v.W - 70), y = clamp(v.sy(r.box[1]) - 16, 18, v.H - 30);
    chip.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
  }
  wake();
}
function show(p, kept) {
  open?.el.classList.remove("open");
  open = p;
  info.hidden = !p;
  info.classList.toggle("kept", !!kept);
  if (!p) return;
  if (kept) p.el.classList.add("open");
  info.innerHTML = `<strong>${safe(p.title)}</strong><p>${safe(p.detail)}</p><address>${safe(p.address)}</address>` +
    (kept ? `<p class="goto"><a href="${safe(p.url)}">Details</a><a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.point ? p.address : p.address + ", NY")}">Directions</a></p>` : "");
  if (small()) return;
  const [x, y] = at(p), w = info.offsetWidth, h = info.offsetHeight;
  const gap = p.box.w / 2 + 22;
  const left = x + gap + w < v.W - 12 ? x + gap : x - gap - w;
  info.style.transform = `translate(${clamp(left, 12, v.W - w - 12)}px,${clamp(y - h / 2, 12, v.H - h - 12)}px)`;
}
function bindPlace(p) {
  p.el.onpointerenter = (e) => { if (!drag && e.pointerType === "mouse" && !info.classList.contains("kept")) { setHood(null); show(p); } };
  p.el.onpointerleave = () => { if (!info.classList.contains("kept")) show(null); };
  p.el.onfocus = () => {
    if (!p.el.matches(":focus-visible")) return;
    const [x, y] = at(p);
    if (x < 60 || x > v.W - 60 || y < 60 || y > v.H - 60) {
      v.x += (x - v.W / 2) / v.k;
      v.y -= (y - v.H / 2) / v.k;
      hold();
      dirty = true;
      paint();
    }
    show(p, true);
  };
  p.el.onclick = () => { setHood(null); info.classList.contains("kept") && open === p ? show(null) : show(p, true); };
}
places.forEach(bindPlace);
function schoolIcon(name) {
  if (/Junior-Senior|Middle School High School/.test(name)) return "school";
  if (/Middle|Junior High|Brighton Academy|STEM at Blodgett/.test(name)) return "middle";
  if (/High School|Institute of Technology|Public Service Leadership/.test(name)) return "high";
  if (/Elementary|Primary|Seymour Dual Language/.test(name)) return "elementary";
  return "school";
}
function selectDistrict(name) {
  show(null);
  setHood(null);
  for (const p of places) if (p.point) p.el.remove();
  places = landmarks;
  selected = null;
  picker.value = name;
  const d = districts.find(q => q.name === name);
  if (d) {
    const region = map.regions.find(q => q.name === name);
    const bounds = [...region.box];
    const schools = d.schools.map(school => {
      const [x,y] = school.point;
      bounds[0] = Math.min(x,bounds[0]); bounds[1] = Math.min(y,bounds[1]);
      bounds[2] = Math.max(x,bounds[2]); bounds[3] = Math.max(y,bounds[3]);
      const p = makePlace({
        id: schoolIcon(school.name),
        title: school.name, name: school.name.replace(/ School$/, ""),
        point: school.point, detail: name + " school district", address: school.address,
        url: school.url || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(school.name + " " + school.address),
      });
      bindPlace(p);
      return p;
    });
    places = [...landmarks, ...schools];
    selected = {region, bounds};
  }
  resize();
}
if (districts) picker.onchange = () => selectDistrict(picker.value);
$(".imap-town.eruv button").onclick = () => {
  show(null);
  info.hidden = false;
  info.innerHTML = "<strong>The eruv</strong><p>Inside this line, you can carry and push a stroller on Shabbat. It includes all four synagogues, Chabad, the JCC and Hillel.</p><p class=\"goto\"><a href=\"https://www.stocsyracuse.org/eruv\">Check this week’s status</a></p>";
  info.classList.add("kept");
  if (small()) return;
  const [x, y] = at(labels.find((q) => q.cls === "eruv"));
  info.style.transform = `translate(${clamp(x - 360, 12, v.W - info.offsetWidth - 12)}px,${clamp(y - 60, 12, v.H - info.offsetHeight - 12)}px)`;
};

// Dragging can begin anywhere, including on a drawing. A drag is never a click.
let drag = null, dragged = false;
stage.addEventListener("pointerdown", (e) => {
  dragged = false;
  if (e.button || e.target.closest(".imap-zoom,.imap-info")) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: v.x, cy: v.y };
});
stage.addEventListener("dragstart", (e) => e.preventDefault());
stage.addEventListener("pointermove", (e) => {
  if (drag?.id === e.pointerId) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    if (!dragged) {
      dragged = true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("drag");
      show(null);
      setHood(null);
    }
    v.x = drag.cx - dx / v.k;
    v.y = drag.cy + dy / v.k;
    hold();
    wake();
    return;
  }
  if (e.pointerType !== "mouse" || e.target.closest(".imap-place,.imap-zoom,.imap-info")) return;
  const r = stage.getBoundingClientRect();
  setHood(map.regionAt(v.wx(e.clientX - r.left), v.wy(e.clientY - r.top)) || null);
});
const release = () => { drag = null; stage.classList.remove("drag"); };
addEventListener("pointerup", release);
addEventListener("pointercancel", release);
stage.addEventListener("pointerleave", () => setHood(null));
stage.addEventListener("click", (e) => {
  if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
}, true);
stage.addEventListener("click", (e) => {
  if (e.target.closest(".imap-place,.imap-zoom,.imap-info,.imap-town")) return;
  show(null);
  const r = stage.getBoundingClientRect();
  const region = map.regionAt(v.wx(e.clientX - r.left), v.wy(e.clientY - r.top));
  if (districts) selectDistrict(region?.name || "");
  else if (e.pointerType !== "mouse") setHood(region || null);
});
stage.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { show(null); setHood(null); }
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (!step) return;
  e.preventDefault();
  v.x += (step[0] * 90) / v.k;
  v.y += (step[1] * 90) / v.k;
  show(null);
  hold();
  wake();
});
stage.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => {
  const next = clamp(level + +b.dataset.z, 0, 2);
  if (next === level) return;
  level = next;
  show(null);
  setHood(null);
  v.k = scale(level);
  arrange();
  hold();
  wake();
}));
function resize() {
  v.measure();
  saved = [];
  level = startView.level;
  v.k = scale(level);
  [v.x, v.y] = startView.center;
  if (districts) [v.x, v.y] = [1150, 0];
  if (selected) {
    const [l,b,r,t] = selected.bounds;
    v.x = (l+r)/2;
    v.y = (b+t)/2;
  }
  hold();
  arrange();
  dirty = true;
  paint();
}
let size = "", soon;
// A phone's address bar changes the height as you scroll. That keeps your place.
const check = () => {
  const now = stage.clientWidth + "x" + stage.clientHeight;
  if (now === size) return;
  const sameWidth = v.W === stage.clientWidth && Math.abs(v.H - stage.clientHeight) < 120;
  size = now;
  if (sameWidth) { v.measure(); dirty = true; paint(); }
  else resize();
};
check();
$(".imap-zoom").hidden = false;
new ResizeObserver(() => { clearTimeout(soon); soon = setTimeout(check, 120); }).observe(stage);
map.relief.decode().then(wake, () => {});
stage.classList.add("ready");
}

// The map data is large, so it loads when the map is nearly in view.
const fail = () => stage.classList.add("unavailable");
new IntersectionObserver((entries, watcher) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  watcher.disconnect();
  const script = document.createElement("script");
  script.src = "maps/syracuse-home.js";
  script.onload = () => document.fonts.ready.then(() => start(window.syracuseHome)).catch((e) => { fail(); throw e; });
  script.onerror = fail;
  document.head.append(script);
}, { rootMargin: "600px" }).observe(stage);
})();
