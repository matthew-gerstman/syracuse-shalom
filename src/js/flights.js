// The server-rendered schedule links are also the data source for the map.
(() => {
  "use strict";
  const root = document.querySelector(".flight-guide");
  if (!root || !window.ResizeObserver || !window.SVGPathElement) return;
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)];
  const map = $(".airspace"),
    labels = $(".labels"),
    lines = $(".lines"),
    input = $("input");
  const mode = $("#mode"),
    listLabel = mode.innerHTML;
  const compact = matchMedia("(max-width:660px)");
  const reducedMotion = matchMedia("(prefers-reduced-motion:reduce)");
  const regions = [[]],
    cities = {},
    short = {},
    links = {},
    coords = { SYR: [800.81, 134.08] };
  const routes = [];
  const clean = (text) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[^a-z0-9]/g, "");
  // Cities with multiple airports use the first airport as their map marker.
  for (const section of $$(".region")) {
    const regionCodes = [];
    for (const destination of section.querySelectorAll(".destination")) {
      const anchors = [...destination.querySelectorAll("a")];
      const id = anchors[0].dataset.code;
      const { city, label, point } = destination.dataset;
      coords[id] = JSON.parse(point);
      cities[id] = city;
      short[id] = label;
      links[id] = anchors;
      regionCodes.push(id);
      for (const anchor of anchors) {
        const { code } = anchor.dataset;
        const fields = [
          code,
          city,
          anchor.querySelector(".airport-name").textContent,
          anchor.querySelector("small").textContent,
        ];
        if (city === "New York City") fields.push("NYC");
        routes.push({ code, id, anchor, fields: fields.map(clean) });
      }
    }
    regions.push(regionCodes);
    regions[0].push(...regionCodes);
  }
  const florida = (c) => regions[4].includes(c);
  const floridaCount = routes.filter(({ id }) => florida(id)).length;
  const regionOf = (c) => regions.findIndex((r, i) => i > 0 && r.includes(c));
  let region = 0,
    selected = regions[0][0],
    list = false,
    frame = 0,
    paths = {};
  const shown = () => regions[region];

  function renderTicket() {
    $("#destination").textContent = cities[selected];
    $(".rows").replaceChildren(
      ...links[selected].map((anchor) => anchor.cloneNode(true)),
    );
  }
  function element(tag, cls, x, y, text) {
    const el = document.createElement(tag);
    el.className = cls;
    el.style.left = x + "px";
    el.style.top = y + "px";
    if (text) el.textContent = text;
    labels.appendChild(el);
    return el;
  }
  function setRoute(c, focus = false) {
    selected = c;
    renderTicket();
    draw(true, focus);
  }

  function makeButton(c, kind, x, y, text, cluster) {
    const duplicatePin = kind === "pin" && text !== false;
    const b = element(
      duplicatePin ? "span" : "button",
      kind + (selected === c ? " on" : ""),
      x,
      y,
      text,
    );
    b.dataset.city = c;
    const pinOnly = kind === "pin" && text === false;
    b.setAttribute(
      "aria-label",
      cluster
        ? "Show all Florida airports"
        : cities[c] + " · " + links[c].map((a) => a.dataset.code).join(" and "),
    );
    if (!cluster && !duplicatePin)
      b.setAttribute("aria-pressed", selected === c);
    if (duplicatePin) b.setAttribute("aria-hidden", "true");
    b.onclick = (event) => {
      const keyboard = event.detail === 0;
      if (cluster)
        changeRegion(4, florida(selected) ? selected : regions[4][0], keyboard);
      else if (!region && pinOnly) changeRegion(regionOf(c), c, keyboard);
      else setRoute(c, keyboard);
    };
    b.onmouseenter = b.onfocus = () => highlight(c, true);
    b.onmouseleave = b.onblur = () => highlight(c, false);
    return b;
  }
  function highlight(c, on) {
    if (c !== selected && paths[c]) paths[c].classList.toggle("lit", on);
    labels
      .querySelectorAll('[data-city="' + c + '"]')
      .forEach((n) => n.classList.toggle("lit", on));
  }
  function path(d, cls) {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    p.setAttribute("class", cls);
    lines.appendChild(p);
    return p;
  }
  function draw(animate = false, focus = false) {
    if (list || !map.clientWidth) return;
    cancelAnimationFrame(frame);
    paths = {};
    labels.replaceChildren();
    lines.replaceChildren();
    const W = map.clientWidth,
      H = map.clientHeight;
    const tiny = compact.matches;
    // Center and visible width in the projected terrain image, for each region.
    const [cx, cy, extent] = [
      tiny ? [428, 297, 1200] : [458, 328, 1260],
      tiny ? [823, 196, 358] : [825, 184, 471],
      tiny ? [387, 262, 1210] : [384, 179, 1240],
      tiny ? [598, 269, 755] : [631, 271, 967],
      tiny ? [746, 583, 223] : [748, 586, 272],
    ][region];
    const zoom = W / extent;
    const project = ([x, y]) => [
      (x - cx) * zoom + W / 2,
      (y - cy) * zoom + H / 2,
    ];
    const fl = region === 4;
    $$(".geo").forEach((img, i) => {
      img.hidden = Boolean(i) !== fl;
      const [x, y, w] = i ? [540, 450, 395] : [-275, -290, 1500];
      const [left, top] = project([x, y]);
      Object.assign(img.style, {
        left: left + "px",
        top: top + "px",
        width: w * zoom + "px",
      });
    });
    const [sx, sy] = project(coords.SYR);
    // Keep the Florida airports together until the visitor opens the regional view.
    const codes = region
      ? shown()
      : shown().filter(
          (c) =>
            !florida(c) || c === (florida(selected) ? selected : regions[4][0]),
        );
    const cityPoint = (c) => project(coords[c]);
    const scale = Math.min(1.45, Math.max(0.91, W / 720));
    // Label sides and offsets keep the Northeast and the Florida coast legible.
    const stops = {
      JFK: "R",
      BOS: "R",
      PHL: "R",
      DCA: "R",
      LAS: "B",
      DEN: "B",
      ORD: "B",
      DTW: "B",
      MSP: "T",
      BNA: "L",
      DFW: "B",
      ATL: "L",
      RDU: "R",
      CHS: "R",
      MYR: "R",
      CLT: "L",
      MCO: "R",
      TPA: "L",
      PIE: "L",
      SRQ: "L",
      PGD: "L",
      RSW: "L",
      FLL: "R",
      MIA: "R",
    };
    const hide = region
      ? []
      : tiny
        ? ["PHL", "DCA", "DTW", "RDU", "CLT", "MYR", "CHS", "BNA", "BOS"]
        : ["MYR", "CLT"];
    const offsets =
      region === 4
        ? { TPA: -26, PIE: -6, SRQ: 1, PGD: 3, RSW: 8, FLL: -6, MIA: 6 }
        : region === 0
          ? {
              MSP: -3,
              DTW: 5,
              BOS: -4,
              PHL: 1,
              DCA: 4,
              CHS: 3,
              ORD: 3,
              ATL: 2,
              JFK: -1,
            }
          : {};
    if (!region) {
      if (selected === "MYR") {
        hide.push("CHS");
        offsets.MYR = 4;
      }
      if (selected === "CLT") offsets.CLT = 6;
      if (tiny) {
        stops.JFK = "B";
        offsets.JFK = 15;
        if (["DCA", "BOS", "PHL"].includes(selected)) hide.push("JFK");
        if (selected === "DTW") {
          hide.push("ORD");
          offsets.DTW = 4;
        }
        if (selected === "CLT" || selected === "BNA") hide.push("ATL");
        stops.BOS = "B";
        offsets.BOS = 21;
        stops.DCA = "B";
        stops.PHL = "B";
        offsets.PHL = 9;
        stops.RDU = "B";
        offsets.RDU = 19;
        stops.MYR = "B";
        offsets.MYR = 9;
        stops.CHS = "B";
        offsets.CHS = 5;
        for (const c of regions[4]) {
          stops[c] = "B";
          offsets[c] = 8;
        }
      }
    }
    if (tiny && region === 2) {
      stops.DTW = "B";
      stops.MSP = "T";
      stops.ORD = "L";
      offsets.MSP = -8;
      offsets.DTW = 6;
    }
    if (region === 3) {
      stops.CLT = "L";
      stops.MYR = "R";
      stops.CHS = "R";
      offsets.CLT = tiny ? 5 : 0;
      offsets.BNA = tiny ? -11 : 0;
      offsets.CHS = tiny ? 10 : 4;
      offsets.MYR = tiny ? -3 : -2;
      offsets.ATL = tiny ? 8 : 0;
    }
    if (region === 1) {
      stops.BOS = "B";
      stops.JFK = "R";
      stops.PHL = "L";
      stops.DCA = "B";
    }
    if (!region || region === 2)
      element(
        "span",
        "sea land",
        ...project(tiny ? [310, -55] : [215, 45]),
        "Canada",
      );
    if (!region || region === 3)
      element(
        "span",
        "sea",
        ...project(region === 3 ? [548, 494] : [440, 586]),
        "Gulf of Mexico",
      );
    if (region === 1 || (!region && !tiny))
      element(
        "span",
        "sea",
        ...project(region === 1 ? [944, 261] : [964, 457]),
        "Atlantic Ocean",
      );
    const count = shown().reduce((n, c) => n + links[c].length, 0);
    $(".count strong").textContent = count;
    $(".compass").style.display = fl ? "none" : "";
    let active;
    for (const c of [...codes.filter((c) => c !== selected), selected]) {
      const [x, y] = cityPoint(c);
      const bend =
        {
          JFK: 0.45,
          BOS: 0.27,
          DCA: 0.24,
          LAS: 0.26,
          DEN: 0.21,
          MSP: 0.21,
          ORD: 0.21,
          DTW: 0.19,
          MCO: 0.12,
        }[c] || 0.16;
      const side = x < sx ? -1 : 1;
      const tx = fl
        ? (x + sx) / 2 + W * 0.08
        : (x + sx) / 2 + side * (y - sy) * bend;
      const ty = fl ? (y + sy) / 2 : (y + sy) / 2 - Math.abs(x - sx) * bend;
      const d = "M" + sx + " " + sy + " Q" + tx + " " + ty + " " + x + " " + y;
      if (c === selected) path(d, "under");
      paths[c] = path(d, c === selected ? "active" : "route");
      if (c === selected) active = paths[c];
    }
    positionPlane(active, scale, animate, fl ? cityPoint(selected)[1] : null);
    if (!fl) {
      lines.insertAdjacentHTML(
        "beforeend",
        '<circle cx="' +
          sx +
          '" cy="' +
          sy +
          '" r="' +
          12 * scale +
          '" class="halo"/><circle cx="' +
          sx +
          '" cy="' +
          sy +
          '" r="' +
          6 * scale +
          '" class="hub"/>',
      );
      element("span", "origin", sx, sy - 15 * scale, "Syracuse");
    }
    for (const c of codes) {
      const [x, y] = cityPoint(c),
        cluster = !region && florida(c);
      const hidden = hide.includes(c) && c !== selected;
      const pin = makeButton(c, "pin", x, y, hidden ? false : "", cluster);
      if (hidden) {
        pin.title = cities[c];
        continue;
      }
      const label = cluster
        ? `Florida (${floridaCount}) ↗`
        : short[c] || cities[c];
      const button = makeButton(c, "city", x, y, label, cluster);
      const pos = stops[c] || "R";
      const dx = button.offsetWidth / 2 + 9 * scale;
      const dy = (tiny ? 14 : 17) * scale;
      const lx =
        x +
        (fl && ["PIE", "TPA"].includes(c) ? -16 * scale : 0) +
        (pos === "R" ? dx : pos === "L" ? -dx : 0);
      const ly =
        y +
        (pos === "T" ? -dy : pos === "B" ? dy : 0) +
        (offsets[c] || 0) * scale;
      button.style.left =
        Math.max(
          button.offsetWidth / 2 + 5,
          Math.min(W - button.offsetWidth / 2 - 5, lx),
        ) + "px";
      button.style.top = ly + "px";
      if (fl && ["TPA", "PIE"].includes(c)) {
        const p = path(
          "M" + x + " " + y + " L" + (x - 18 * scale) + " " + ly,
          "leader",
        );
        if (c === selected) p.classList.add("lit");
      }
      if (focus && selected === c) button.focus({ preventScroll: true });
    }
  }

  function positionPlane(active, scale, animate, visibleHeight) {
    const length = active.getTotalLength();
    const plane = path(
      "M11 0 Q10 -1.5 7 -1.5 L3 -1.5 -3 -10 -5 -10 -2 -1.5 -7 -1.5 -10 -4 -11 -4 -10 0 -11 4 -10 4 -7 1.5 -2 1.5 -5 10 -3 10 3 1.5 7 1.5 Q10 1.5 11 0Z",
      "aircraft",
    );
    const started = performance.now(),
      motion = animate && !reducedMotion.matches;
    function fly(now) {
      const t = motion ? Math.min(1, (now - started) / 640) : 1;
      const s =
        visibleHeight !== null
          ? length - Math.max(20, visibleHeight * (0.8 - 0.43 * t))
          : length * (0.12 + 0.43 * (1 - (1 - t) ** 3));
      const a = active.getPointAtLength(s),
        b = active.getPointAtLength(s + 1);
      plane.setAttribute(
        "transform",
        "translate(" +
          a.x +
          " " +
          a.y +
          ") rotate(" +
          (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI +
          ") scale(" +
          Math.min(scale, length / 55) +
          ")",
      );
      if (t < 1) frame = requestAnimationFrame(fly);
    }
    fly(started);
  }
  function changeRegion(index, c, focus = false) {
    region = index;
    $$(".regions button").forEach((b, i) =>
      b.setAttribute("aria-pressed", i === region),
    );
    selected =
      c ||
      (shown().includes(selected) && !(region === 0 && florida(selected))
        ? selected
        : shown()[0]);
    input.value = "";
    renderTicket();
    if (!list && !reducedMotion.matches && map.animate)
      map.animate([{ opacity: 0.7 }, { opacity: 1 }], { duration: 300 });
    if (list) filterRoutes();
    else draw(true, focus);
  }

  // Replace the static links only once the map is ready. Each result opens
  // the city and focuses the schedule for the specific airport selected.
  function enableDirectory() {
    for (const route of routes) {
      const { anchor, code, id } = route;
      const row = document.createElement("button");
      row.className = "result";
      row.append(
        anchor.querySelector("strong").cloneNode(true),
        anchor.querySelector(".airline").cloneNode(true),
      );
      row.insertAdjacentHTML(
        "beforeend",
        '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m7 4 6 6-6 6"/></svg>',
      );
      row.onclick = () => {
        selected = id;
        if (
          !region &&
          (florida(id) || compact.matches || ["MYR", "CLT"].includes(id))
        )
          changeRegion(regionOf(id), id);
        toggle(false);
        $('.rows [data-code="' + code + '"]').focus();
      };
      route.row = row;
    }
    $(".routes").replaceChildren(...routes.map((r) => r.row));
    for (const control of [mode, $(".regions"), $(".find"), $("#found")])
      control.hidden = false;
  }
  function filterRoutes() {
    const q = clean(input.value);
    const exact = routes.find(
      (r) => shown().includes(r.id) && clean(r.code) === q,
    );
    let count = 0;
    for (const route of routes) {
      const match = exact
        ? route === exact
        : shown().includes(route.id) &&
          route.fields.some((field) => field.includes(q));
      route.row.hidden = !match;
      if (match) count++;
    }
    $("#found").textContent = count
      ? count + " airport" + (count === 1 ? "" : "s")
      : "Try a different city, airline or region.";
    $(".routes").scrollTop = 0;
  }
  function toggle(open) {
    list = open;
    mode.innerHTML = open
      ? '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 4 7 2l6 2 5-2v14l-5 2-6-2-5 2ZM7 2v14M13 4v14"/></svg><span>Map<span> view</span></span>'
      : listLabel;
    mode.setAttribute("aria-expanded", open);
    $("#directory").hidden = !list;
    $("#visual").hidden = list;
    if (open) {
      input.value = "";
      filterRoutes();
      input.focus({ preventScroll: true });
    } else {
      renderTicket();
      draw(true);
    }
  }
  mode.onclick = () => toggle(!list);
  input.oninput = filterRoutes;
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && list) {
      toggle(false);
      mode.focus();
    }
  });
  $$(".regions button").forEach((b, i) => (b.onclick = () => changeRegion(i)));
  $$(".step").forEach(
    (b, i) =>
      (b.onclick = () => {
        const choices = shown(),
          idx = choices.indexOf(selected);
        setRoute(
          choices[(idx + (i ? 1 : -1) + choices.length) % choices.length],
        );
      }),
  );

  $("#visual").hidden = false;
  renderTicket();
  draw();
  enableDirectory();
  $("#directory").hidden = true;
  root.classList.add("enhanced");
  new ResizeObserver(() => draw()).observe(map);
  document.fonts.ready.then(() => draw());
})();
