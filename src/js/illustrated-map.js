// The illustrated map on the homepage. Streets, borders, water and the eruv are
// drawn at true scale. Each place gets a small drawing near its address, with a
// line back to the exact spot when the drawing has to step aside.
(() => {
const section = document.querySelector(".imap");
const stage = section?.querySelector(".imap-stage");
if (!stage || !window.mapDrawing) return;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;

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

function camera(stage) {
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
const mapStyle = { streets: 0.2, relief: 0.3, land: "#f6eed6", hood: 0.5, town: 0.24 };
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
const read = key => JSON.parse(section.querySelector("[data-"+key+"]")?.textContent || "null");
const catalog = read("places"), centers = read("centers"), areas = read("areas");
const ratings = read("ratings"), districtData = read("districts"), layers = read("layers");
const toolbar = section.querySelector(".map-toolbar");
const picker = toolbar.querySelector("select");
const panel = toolbar.querySelector("details");
const options = toolbar.querySelector(".map-options");
const params = new URLSearchParams(location.search);
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const requested = districtData?.find(d => slug(d.name) === params.get("district"));
const near = areas.find(area => area.id === params.get("near"));
const levels = ["wide", "medium", "close"];
const preset = read("map-settings");
const template = stage.cloneNode(true);
let config, dispose, currentView;
function visible(p, settings) {
  return !settings.exclude?.includes(p.id) &&
    (settings.include?.includes(p.id) || settings.layers.includes(p.layer));
}
function render(settings) {
  config = structuredClone(settings);
  if (requested) {
    config.boundaries = "districts";
    config.district = requested.name;
    if (!config.layers.includes("school")) config.layers.push("school");
  }
  if (params.has("eruv")) config.eruv = true;
  options.replaceChildren();
  const controls = config.controls ? (config.filters || Object.keys(layers)) : [];
  if (config.controls && config.changeBoundaries) {
    const boundary = document.createElement("select");
    boundary.setAttribute("aria-label", "Map boundaries");
    for (const [key,title] of [["neighborhoods","Neighborhoods"],["districts","School districts"],["none","No boundaries"]]) {
      boundary.add(new Option(title, key));
    }
    boundary.value = config.boundaries;
    boundary.onchange = () => {
      config.boundaries = boundary.value;
      config.district = picker.value = "";
      picker.hidden = config.boundaries !== "districts" || config.districtPicker === false;
      mount();
    };
    options.append(boundary);
  }
  for (const layer of [...controls, ...(config.controls && config.toggleEruv !== false ? ["eruv"] : [])]) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = layer;
    input.checked = layer === "eruv" ? config.eruv : config.layers.includes(layer);
    input.onchange = () => {
      if (layer === "eruv") config.eruv = input.checked;
      else if (input.checked) config.layers.push(layer);
      else config.layers = config.layers.filter(key => key !== layer);
      mount(currentView?.());
    };
    label.append(input, layer === "eruv" ? "Eruv" : layers[layer]);
    options.append(label);
  }
  panel.hidden = !options.childElementCount;
  panel.open = false;
  picker.hidden = config.boundaries !== "districts" || config.districtPicker === false;
  toolbar.hidden = panel.hidden && picker.hidden;
  picker.value = config.boundaries === "districts" ? config.district || "" : "";
  mount();
}
// The sales view uses the same street geometry as the larger map. The labels
// have separate positions so neighbors can be selected even a block apart.
function setupSales(root) {
  const panel = root.querySelector(".sales-map");
  panel.hidden = false;
  root.querySelector(".sale-controls").hidden = false;
  const pins = [...panel.querySelectorAll("button")];
  const cards = [...root.querySelectorAll(".sale-cards a")];
  const [prev, next] = root.querySelectorAll(".sale-controls button");
  const count = root.querySelector(".sale-controls span");
  let current = pins.findIndex(pin => pin.getAttribute("aria-pressed") === "true");
  let paintPins;

  function select(index) {
    current = (index + pins.length) % pins.length;
    pins.forEach((pin, i) => {
      pin.setAttribute("aria-pressed", i === current);
      cards[i].hidden = i !== current;
    });
    count.textContent = (current + 1) + " / " + pins.length;
    paintPins?.();
  }
  prev.onclick = () => select(current - 1);
  next.onclick = () => select(current + 1);
  pins.forEach((pin, i) => { pin.onclick = () => select(i); });
  root.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    select(current + (e.key === "ArrowRight" ? 1 : -1));
    if (panel.contains(e.target)) pins[current].focus({ preventScroll: true });
    else if (e.target.closest("a")) cards[current].focus({ preventScroll: true });
  });
  select(Math.max(0, current));

  return function attach(map) {
    const [ground, overlay] = panel.querySelectorAll("canvas");
    const g = ground.getContext("2d"), c = overlay.getContext("2d");
    const v = camera(panel);
    const homes = pins.map(({ dataset }) => map.project(+dataset.lat, +dataset.lng));
    const jcc = catalog.find(place => place.id === "jcc");
    const [jx, jy] = map.project(jcc.lat, jcc.lng);
    const locations = [];

    function dot(ctx, x, y, radius, fill) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    function label(name, x, y, size, color = "#3d5948") {
      g.font = "bold " + size + "px Georgia";
      g.textAlign = "center";
      const margin = g.measureText(name).width / 2 + 5;
      x = clamp(x, margin, v.W - margin);
      g.lineWidth = 3;
      g.strokeStyle = "#f7f0d9";
      g.strokeText(name, x, y);
      g.fillStyle = color;
      g.fillText(name, x, y);
    }

    function mark(i) {
      const { x, y, left, top } = locations[i];
      const color = i === current ? "#ac421f" : "#244e42";
      c.beginPath();
      c.moveTo(left, top);
      c.lineTo(x, y);
      c.strokeStyle = color;
      c.lineWidth = i === current ? 2 : 1;
      c.stroke();
      dot(c, x, y, i === current ? 5 : 3.5, color);
    }
    paintPins = () => {
      if (!locations.length) return;
      c.clearRect(0, 0, v.W, v.H);
      locations.forEach((_, i) => { if (i !== current) mark(i); });
      mark(current);
    };
    function resize() {
      v.measure();
      if (!v.W || !v.H) return;
      v.x = -1400;
      v.y = -3400;
      v.k = Math.min(v.W / 29000, v.H / 23800);
      paintGround(g, v, { ...map, regions: [] }, {
        land: "#f7f0d9", streets: .18, relief: 0, freeway: "#ce8449",
      });
      v.screen(g);
      v.screen(c);
      const size = clamp(v.W / 35, 11, 18);
      label("Syracuse", v.sx(-4700), v.sy(1400), size + 3);
      label("Camillus", v.sx(-13100), v.sy(3300), size);
      label("Jamesville", v.sx(1550), v.sy(-10600), size);
      label("Fayetteville", v.sx(10800), v.sy(-6500), size);
      label("East Syracuse", v.sx(5700), v.sy(6800), size);
      dot(g, v.sx(jx), v.sy(jy), 5, "#674089");
      label("JCC", v.sx(jx), v.sy(jy) - 10, size, "#5b397b");
      g.fillStyle = "#27493d";
      g.fillRect(15, v.H - 24, v.k * 3218.69, 2);
      g.font = "12px 'DM Sans', sans-serif";
      g.textAlign = "left";
      g.fillText("2 miles", 15, v.H - 30);

      pins.forEach((pin, i) => {
        const [mx, my] = homes[i];
        const left = v.W * pin.dataset.x / 100;
        const top = v.H * pin.dataset.y / 100;
        locations[i] = { x: v.sx(mx), y: v.sy(my), left, top };
        pin.style.left = left + "px";
        pin.style.top = top + "px";
      });
      paintPins();
      panel.classList.add("ready");
    }
    overlay.onclick = event => {
      let closest = 16;
      let index = -1;
      locations.forEach(({ x, y }, i) => {
        const distance = Math.hypot(event.offsetX - x, event.offsetY - y);
        if (distance < closest) { closest = distance; index = i; }
      });
      if (index >= 0) select(index);
    };
    new ResizeObserver(resize).observe(panel);
  };
}

const sales = document.querySelector(".sales");
const attachSales = sales && setupSales(sales);
let baseMap;
function mount(view) {
  if (!window.syracuseHome) return;
  dispose?.();
  const next = template.cloneNode(true);
  section.querySelector(".imap-stage").replaceWith(next);
  start(window.syracuseHome, next, view);
}
function start(D, stage, previous) {
const $ = s => stage.querySelector(s);
const districts = config.boundaries === "districts" ? districtData : null;
let showEruv = config.eruv;
stage.dataset.labels = config.labels || "auto";
stage.dataset.height = config.height || "regular";
$(".imap-credit").hidden = !showEruv;
let selected = null;
if (districts) {
  D = { ...D, regions: districts.map((d,i) => ({...d, kind:"district", tint:i % TINTS.length})) };
} else if (config.boundaries === "none") D = {...D, regions:[]};
const listed = catalog.filter(p => visible(p,config) && (!districts || p.layer !== "school"));
const map = D === window.syracuseHome ? (baseMap ??= loadMap(D)) : loadMap(D);
const [ground, over] = stage.querySelectorAll("canvas");
const g = ground.getContext("2d"), c = over.getContext("2d"), v = camera(stage);
const small = () => v.W < 740;
const info = $(".imap-info");
const HOME = { w: 17000, h: 12700 };
function startingView() {
  if (near) return { center:map.project(near.lat, near.lng), level:2 };
  if (params.has("eruv")) return { center:map.project(...centers.eruv.slice(1)), level:2 };
  const key = (small() && config.mobileCenter) || config.center;
  const point = catalog.find(p=>p.id===key) || areas.find(p=>p.id===key);
  const center = Array.isArray(key) ? key : point ? map.project(point.lat, point.lng)
    : map.project(...(centers[key] || centers.syracuse).slice(1));
  const zoom = (small() && config.mobileZoom) || config.zoom;
  return {center, level: levels.indexOf(zoom)};
}
let level, hood = null, open = null, dirty = true, saved = [];

function makePlace(p) {
  const [mx, my] = p.point || map.project(p.lat, p.lng);
  const el = make(`<button type="button" class="imap-place" aria-label="${safe(p.title)}"><span class="art">${window.mapDrawing(p.icon || p.id, p.layer)}</span><span class="name">${safe(p.name)}</span></button>`);
  if (p.point) el.classList.add("campus");
  stage.append(el);
  return { ...p, el, mx, my, region: map.regionAt(mx, my) };
}
const landmarks = listed.map(makePlace);
let places = landmarks;
const townLabels = config.boundaries === "none" ? [] : districts ? districts.map(d => ({
  name:d.name, at:d.center, cls:"district",
})) : [
  ...TOWNS.map(([name, lat, lng]) => ({ name, at: name === "Liverpool" ? map.project(43.1075, -76.2) : map.project(lat, lng) })),
  { name: "Syracuse", at: map.project(43.0815, -76.128), cls: "city" },
];
const labels = [
  ...townLabels,
  { name: "The eruv", at: map.project(43.0225, -76.1175), cls: "eruv" },
].filter(l => showEruv || l.cls !== "eruv").map((l) => {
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
  return all.length ? [Math.min(...all), Math.max(...all)] : [-8000,8000];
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
    const fit = Math.min((v.W-100)/(right-left), (v.H-districtBar.offsetHeight-90)/(top-bottom), .115);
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
function hideNames() {
  return config.labels === "hidden" || (config.labels !== "always" && small() && level < 2);
}
function layout() {
  stage.classList.toggle("no-names", hideNames());
  const k = scale(level);
  const s = (config.iconSize || 1) * (small() ? [26, 32, 44][level] : clamp(v.W / 30, 40, 60) * [0.85, 1, 1.2][level]);
  const w = hideNames() ? s : Math.max(s, 82);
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
  if (districts || !showEruv || !places.length) {
    // Pack only illustrated places; district names are anchored inside their boundaries.
    const bounds = [spread[0][0]*k-400,-spread[1][1]*k-400,spread[0][1]*k+400,-spread[1][0]*k+400];
    const fixed = [];
    const priority = l => l.cls === "eruv" || ["Jamesville-DeWitt", "Fayetteville-Manlius", "Syracuse City"].includes(l.name);
    for (const l of [...labels].sort((a,b) => priority(b)-priority(a))) {
      const b = l.box;
      b.x = b.ax; b.y = b.ay;
      l.el.hidden = l.cls === "eruv" ? !showEruv : l.cls === "district" && (Boolean(selected) ||
        fixed.some(q => Math.abs(q.x-b.x)<(q.w+b.w)/2 && Math.abs(q.y-b.y)<(q.h+b.h)/2));
      if (!l.el.hidden) fixed.push(b);
      b.hidden = l.el.hidden;
    }
    pack(places.map(p=>p.box), bounds, fixed.map(b=>[b.x-b.w/2,b.y-b.h/2,b.x+b.w/2,b.y+b.h/2]));
    return items.map(({x,y,w,h,s,hidden}) => ({x,y,w,h,s,hidden}));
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
  stage.classList.toggle("no-names", hideNames());
  if (saved[level]) {
    stage.classList.toggle("close", level === 2);
    places.forEach((p, i) => {
      const { s } = saved[level][i];
      p.el.style.setProperty("--s", s + "px");
      p.el.style.setProperty("--w", (hideNames() ? s : Math.max(s, 82)) + "px");
    });
  } else saved[level] = layout();
  [...places, ...labels].forEach((q, i) => (q.box = saved[level][i]));
  for (const l of labels) l.el.hidden = !!l.box.hidden;
  updateZoomButtons();
}
function updateZoomButtons() {
  stage.querySelectorAll("[data-z]").forEach(b => {
    b.disabled = +b.dataset.z < 0 ? v.k <= scale(0) : v.k >= scale(2);
  });
}
// Keep the middle of the view among the places.
function hold() {
  if (districts) {
    v.x = clamp(v.x, -35000, 30000);
    v.y = clamp(v.y, -38000, 42000);
    return;
  }
  const f = map.frame;
  [v.x, v.y] = [v.x, v.y].map((at, n) => {
    const half = (n ? v.H : v.W) / 2 / v.k;
    return clamp(at, f[n] + half, f[n + 2] - half);
  });
}
// Project cached marker layouts at the exact pinch scale between presets.
const at = (q) => {
  const ratio = v.k / scale(level);
  return [v.sx(0) + q.box.x * ratio, v.sy(0) + q.box.y * ratio];
};
function paint() {
  dirty = false;
  paintGround(g, v, map, mapStyle);
  if (showEruv) paintEruv(g, v, map, { width: small() ? 3 : 4.4, fill: "#ffc34a66" });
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
  const directions = `<a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.point ? p.address : p.address + ", NY")}">Directions</a>`;
  info.innerHTML = `<strong>${safe(p.title)}</strong><p>${safe(p.detail)}</p><address>${safe(p.address)}</address>` +
    (kept ? `<p class="goto"><a href="${safe(p.url)}">Details</a>${directions}</p>` : "");
  if (small()) return;
  const [x, y] = at(p), w = info.offsetWidth, h = info.offsetHeight;
  const gap = p.box.w / 2 + 22;
  const left = x + gap + w < v.W - 12 ? x + gap : x - gap - w;
  info.style.transform = `translate(${clamp(left, 12, v.W - w - 12)}px,${clamp(y - h / 2, 12, v.H - h - 12)}px)`;
}
function bindPlace(p) {
  p.el.onpointerenter = (e) => { if (!flight && !drag && performance.now() > hoverAfter && e.pointerType === "mouse" && !info.classList.contains("kept")) { setHood(null); show(p); } };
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
const districtBar = $(".imap-district");
const back = districtBar?.querySelector("button");
let overview = previous?.overview ?? null, flight;
function stopFlight() {
  flight?.cancel();
  flight = null;
}
// Draw the area covering both views once. The compositor can then move it
// without redrawing thousands of streets and rearranging markers every frame.
function flyFrom(from) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sheet = document.createElement("canvas");
  sheet.className = "imap-flight";
  const scene = camera(stage);
  for (const [axis, dim] of [["x","W"],["y","H"]]) {
    const min = Math.min(from[axis] - v[dim]/(2*from.k), v[axis] - v[dim]/(2*v.k));
    const max = Math.max(from[axis] + v[dim]/(2*from.k), v[axis] + v[dim]/(2*v.k));
    scene[axis] = (min + max) / 2;
    scene[dim] = max - min;
  }
  scene.k = Math.min(Math.max(from.k,v.k) * v.R, 3072/Math.max(scene.W,scene.H));
  sheet.width = scene.W = Math.ceil(scene.W * scene.k);
  sheet.height = scene.H = Math.ceil(scene.H * scene.k);
  paintGround(sheet.getContext("2d"), scene, map, mapStyle);
  const transform = pose => {
    const k = pose.k / scene.k;
    return `translate(${v.W/2 - scene.sx(pose.x)*k}px,${v.H/2 - scene.sy(pose.y)*k}px) scale(${k})`;
  };
  stage.append(sheet);
  const motion = sheet.animate([
    {transform:transform(from), opacity:1, easing:"cubic-bezier(.35,0,.18,1)"},
    {transform:transform(v), opacity:1, offset:0.8},
    {transform:transform(v), opacity:0},
  ], {duration:680});
  flight = motion;
  motion.oncancel = motion.onfinish = () => {
    sheet.remove();
    if (flight === motion) flight = null;
  };
}
if (back) back.onclick = () => {
  selectDistrict("");
  stage.focus({preventScroll:true});
};
function selectDistrict(name) {
  if (selected?.region.name === name) return;
  const from = level == null ? null : {x:v.x, y:v.y, k:v.k};
  if (from && !selected && name) overview = {center:[v.x,v.y], zoom:levels[level], k:v.k};
  if (!name && overview) {
    previous = overview;
    overview = null;
  }
  districtBar.hidden = !name;
  districtBar.querySelector("strong").textContent = name;
  const links = districtBar.querySelector(".imap-ratings");
  links.replaceChildren();
  for (const [label, value, url] of ratings[name] || []) {
    const link = document.createElement("a");
    link.href = url;
    const score = document.createElement("b");
    score.textContent = value;
    link.append(label, " ", score);
    links.append(link);
  }
  show(null);
  setHood(null);
  for (const p of places) if (p.point) p.el.remove();
  selected = null;
  picker.value = name;
  config.district = name;
  const d = districts.find(q => q.name === name);
  const schoolsOnly = Boolean(d) && config.selection === "schools-only";
  const withJewishLife = Boolean(d) && config.selection === "schools-jewish";
  const focused = schoolsOnly || withJewishLife;
  places = focused ? [] : landmarks;
  for (const p of landmarks) {
    if (schoolsOnly || (withJewishLife && !["synagogues", "jewish", "education"].includes(p.layer))) {
      p.el.remove();
      continue;
    }
    if (focused) places.push(p);
    if (!p.el.parentNode) stage.append(p.el);
  }
  showEruv = config.eruv && !schoolsOnly;
  $(".imap-credit").hidden = !showEruv;
  panel.hidden = focused || !options.childElementCount;
  if (focused) panel.open = false;
  if (d) {
    const region = map.regions.find(q => q.name === name);
    const bounds = [...region.box];
    const showSchools = focused || (config.layers.includes("school") && config.selection !== "highlight");
    const schools = (showSchools ? d.schools : []).map(school => {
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
    places = [...places, ...schools];
    selected = {region, bounds};
  }
  resize();
  if (from) flyFrom(from);
}
if (districts) picker.onchange = () => selectDistrict(picker.value);
if (showEruv) $(".imap-town.eruv button").onclick = () => {
  show(null);
  info.hidden = false;
  info.innerHTML = "<strong>The eruv</strong><p>Inside this line, you can carry and push a stroller on Shabbat. It includes all four synagogues, Chabad, the JCC and Hillel.</p><p class=\"goto\"><a href=\"https://www.stocsyracuse.org/eruv\">Check this week’s status</a></p>";
  info.classList.add("kept");
  if (small()) return;
  const [x, y] = at(labels.find((q) => q.cls === "eruv"));
  info.style.transform = `translate(${clamp(x - 360, 12, v.W - info.offsetWidth - 12)}px,${clamp(y - 60, 12, v.H - info.offsetHeight - 12)}px)`;
};

// Dragging can begin anywhere, including on a drawing. A drag is never a click.
let drag = null, dragged = false, hoverAfter = 0;
const contacts = new Map();
let pinch;
function pair() {
  const [a,b] = contacts.values();
  const rect = stage.getBoundingClientRect();
  return {
    x: (a.clientX + b.clientX)/2 - rect.left,
    y: (a.clientY + b.clientY)/2 - rect.top,
    distance: Math.max(1, Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY)),
  };
}
function startDrag(e) {
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: v.x, cy: v.y };
}
stage.addEventListener("pointerdown", (e) => {
  if (!contacts.size) dragged = false;
  if (e.button || contacts.size >= 2 || e.target.closest(".imap-zoom,.imap-info,.imap-district")) return;
  stopFlight();
  contacts.set(e.pointerId, e);
  if (contacts.size === 1) return startDrag(e);
  for (const id of contacts.keys()) stage.setPointerCapture(id);
  const mid = pair();
  pinch = {x:v.wx(mid.x), y:v.wy(mid.y), k:v.k, distance:mid.distance};
  dragged = true;
  stage.classList.add("drag");
  show(null);
  setHood(null);
});
stage.addEventListener("dragstart", (e) => e.preventDefault());
stage.addEventListener("pointermove", (e) => {
  if (contacts.has(e.pointerId)) contacts.set(e.pointerId, e);
  if (pinch) {
    const mid = pair();
    v.k = clamp(pinch.k * mid.distance / pinch.distance, scale(0), scale(2));
    v.x = pinch.x - (mid.x - v.W/2) / v.k;
    v.y = pinch.y + (mid.y - v.H/2) / v.k;
    const next = v.k >= scale(2) ? 2 : v.k >= scale(1) ? 1 : 0;
    if (next !== level) { level = next; arrange(); }
    else updateZoomButtons();
    hold();
    wake();
    return;
  }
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
  if (flight || e.pointerType !== "mouse" || e.target.closest(".imap-place,.imap-zoom,.imap-info,.imap-district")) return;
  const r = stage.getBoundingClientRect();
  setHood(map.regionAt(v.wx(e.clientX - r.left), v.wy(e.clientY - r.top)) || null);
});
const release = (e) => {
  if (!contacts.delete(e.pointerId)) return;
  pinch = null;
  if (contacts.size) return startDrag(contacts.values().next().value);
  if (dragged) hoverAfter = performance.now() + 180;
  drag = null;
  stage.classList.remove("drag");
};
stage.addEventListener("pointerup", release);
stage.addEventListener("pointercancel", release);
stage.addEventListener("pointerleave", e => {
  if (!stage.hasPointerCapture(e.pointerId)) release(e);
  setHood(null);
});
stage.addEventListener("click", (e) => {
  if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
}, true);
stage.addEventListener("click", (e) => {
  if (e.target.closest(".imap-place,.imap-zoom,.imap-info,.imap-town,.imap-district")) return;
  show(null);
  const r = stage.getBoundingClientRect();
  const region = map.regionAt(v.wx(e.clientX - r.left), v.wy(e.clientY - r.top));
  if (districts) selectDistrict(region?.name || "");
  else if (e.pointerType !== "mouse") setHood(region || null);
});
stage.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (selected && info.hidden) back.click();
    else { show(null); setHood(null); }
    return;
  }
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (!step) return;
  stopFlight();
  e.preventDefault();
  v.x += (step[0] * 90) / v.k;
  v.y += (step[1] * 90) / v.k;
  show(null);
  hold();
  wake();
});
stage.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => {
  const next = +b.dataset.z > 0 ? (v.k < scale(1) ? 1 : 2) : (v.k > scale(1) ? 1 : 0);
  stopFlight();
  level = next;
  show(null);
  setHood(null);
  v.k = scale(level);
  arrange();
  hold();
  wake();
}));
function resize() {
  stopFlight();
  v.measure();
  saved = [];
  const startView = startingView();
  level = selected ? 1 : startView.level;
  v.k = scale(level);
  [v.x, v.y] = startView.center;

  if (selected) {
    const [l,b,r,t] = selected.bounds;
    v.x = (l+r)/2;
    v.y = (b+t)/2 + districtBar.offsetHeight/(2*v.k);
  }
  if (previous) {
    [v.x,v.y] = previous.center;
    level = levels.indexOf(previous.zoom);
    v.k = previous.k ?? scale(level);
    previous = null;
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
if (districts && picker.value) {
  selectDistrict(picker.value);
  size = stage.clientWidth + "x" + stage.clientHeight;
} else check();
$(".imap-zoom").hidden = false;
const observer = new ResizeObserver(() => { clearTimeout(soon); soon = setTimeout(check, 120); });
observer.observe(stage);
dispose = () => { stopFlight(); observer.disconnect(); clearTimeout(soon); picker.onchange = null; };
currentView = () => ({center:[Math.round(v.x), Math.round(v.y)],zoom:levels[level],district:picker.value,overview});
map.relief.decode().then(wake, () => {});
stage.classList.add("ready");
}

window.syracuseMap = {render, visible, catalog, layers, centers, areas, view: () => currentView?.()};
render(preset);
// The map data is large, so it loads when the map is nearly in view.
const fail = () => {
  section.querySelector(".imap-stage").classList.add("unavailable");
  if (sales) sales.querySelector(".sales-map").hidden = true;
};
const loader = new IntersectionObserver((entries, watcher) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  watcher.disconnect();
  const script = document.createElement("script");
  script.src = "maps/syracuse-home.js";
  script.onload = () => document.fonts.ready.then(() => {
    mount();
    if (attachSales) attachSales(baseMap ?? loadMap(window.syracuseHome));
  }).catch((e) => { fail(); throw e; });
  script.onerror = fail;
  document.head.append(script);
}, { rootMargin: "600px" });
loader.observe(stage);
if (sales) loader.observe(sales);
})();
