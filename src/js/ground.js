(() => {
  const root = document.querySelector("#ground");
  const get = selector => root.querySelector(selector);
  const viewport = get(".viewport");
  const network = get(".network");
  const select = get("select");
  const modes = [...root.querySelectorAll(".regions button")];
  const [plus, minus] = root.querySelectorAll(".magnify button");
  const paths = [...network.querySelectorAll("g[data-mode] path")];
  const stations = [...network.querySelectorAll("button.station")];
  const hub = get(".hub-label");
  const priority = ["New York City", "Boston", "Chicago", "Toronto", "Cleveland",
    "Buffalo", "Rochester", "Albany", "Binghamton", "Ithaca", "Watertown",
    "Lake Placid", "Scranton", "Utica", "Massena", "Erie", "Toledo", "South Bend"];
  let mode = "all";
  let zoom = 1;

  function position(el) {
    const [x, y] = JSON.parse(el.dataset.point);
    el.style.left = (x - 545) / 390 * 100 + "%";
    el.style.top = (y - 48) / 187 * 100 + "%";
  }
  position(hub);
  for (const station of stations) {
    position(station);
    station.onclick = () => {
      select.value = station.ariaLabel;
      update();
    };
  }

  // Lay out the selected city first. Other names appear as space permits.
  function layout() {
    const width = network.clientWidth;
    const height = network.clientHeight;
    const rank = el => {
      const index = priority.indexOf(el.ariaLabel);
      return el.ariaLabel === select.value ? -1 : index < 0 ? priority.length : index;
    };
    const markers = stations.filter(el => !el.hidden).sort((a,b) => rank(a) - rank(b));
    const boxes = [[hub.offsetLeft-46,hub.offsetTop-40,hub.offsetLeft+46,hub.offsetTop+6]];
    for (const marker of markers) {
      const x = marker.offsetLeft, y = marker.offsetTop;
      boxes.push([x-5,y-5,x+5,y+5]);
    }
    const fits = ([l,t,r,b]) => l >= 0 && t >= 0 && r <= width && b <= height &&
      !boxes.some(([x,y,u,v]) => l < u && r > x && t < v && b > y);
    for (const marker of markers) {
      const x = marker.offsetLeft, y = marker.offsetTop;
      const label = marker.firstElementChild;
      const w = label.offsetWidth, h = label.offsetHeight;
      const options = [[-w/2,9],[-w/2,-h-9],[9,-h/2],[-w-9,-h/2],
        [6,6],[-w-6,6],[6,-h-6],[-w-6,-h-6]];
      const spot = options.find(([dx,dy]) => fits([x+dx,y+dy,x+dx+w,y+dy+h]));
      const [dx,dy] = spot || options[0];
      label.style.left = (9+dx)+"px";
      label.style.top = (9+dy)+"px";
      label.style.visibility = spot ? "visible" : "hidden";
      if (spot) boxes.push([x+dx,y+dy,x+dx+w,y+dy+h]);
    }
  }

  function center() {
    const active = get('.station[aria-pressed="true"]');
    const midpoint = (a,b,span) => Math.abs(a-b) < span-120 ? (a+b)/2 : a;
    viewport.scrollLeft = midpoint(active.offsetLeft,hub.offsetLeft,viewport.clientWidth) - viewport.clientWidth/2;
    viewport.scrollTop = midpoint(active.offsetTop,hub.offsetTop,viewport.clientHeight) - viewport.clientHeight/2;
  }

  function resize() {
    network.style.width = Math.max(840,viewport.clientWidth,viewport.clientHeight*390/187)*zoom+"px";
    plus.disabled = zoom === 3;
    minus.disabled = zoom === 1;
    layout();
    center();
  }

  function update(recenter = false) {
    modes.forEach(button => button.setAttribute("aria-pressed", button.dataset.mode === mode));
    const available = new Set();
    for (const path of paths) {
      const type = path.parentNode.dataset.mode;
      const show = mode === "all" || mode === type;
      path.parentNode.style.display = show ? "" : "none";
      if (show) available.add(path.dataset.name);
    }
    for (const option of select.options) option.hidden = option.disabled = !available.has(option.value);
    if (!available.has(select.value)) select.value = "New York City";
    for (const station of stations) {
      station.hidden = !available.has(station.ariaLabel);
      station.setAttribute("aria-pressed", station.ariaLabel === select.value);
    }
    const chosen = get(".chosen"), rows = get(".rows");
    chosen.replaceChildren();
    rows.replaceChildren();
    for (const path of paths) {
      const type = path.parentNode.dataset.mode;
      if (path.dataset.name !== select.value || (mode !== "all" && mode !== type)) continue;
      const highlight = path.cloneNode();
      highlight.dataset.mode = type;
      chosen.append(highlight);
      const row = document.createElement("div");
      row.dataset.mode = type;
      const carrier = document.createElement("span");
      carrier.className = "airline";
      const title = document.createElement("b");
      title.textContent = type === "train" ? "Amtrak" : "Bus";
      const names = document.createElement("small");
      names.textContent = path.dataset.operators;
      const duration = document.createElement("strong");
      const minutes = Number(path.dataset.time);
      duration.textContent = [minutes >= 60 && Math.floor(minutes/60)+"h", minutes%60 && minutes%60+"m"].filter(Boolean).join(" ");
      carrier.append(title,names);
      row.append(carrier,duration);
      rows.append(row);
    }
    layout();
    if (recenter) center();
  }

  // Touch and trackpads scroll natively. Allow dragging with a mouse too.
  let drag;
  viewport.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("button")) return;
    drag = { x: event.clientX + viewport.scrollLeft, y: event.clientY + viewport.scrollTop };
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener("pointermove", event => {
    if (!drag) return;
    viewport.scrollLeft = drag.x - event.clientX;
    viewport.scrollTop = drag.y - event.clientY;
  });
  viewport.addEventListener("lostpointercapture", () => { drag = null; });

  modes.forEach(button => button.onclick = () => {
    mode = button.dataset.mode;
    update(true);
  });
  select.onchange = () => update(true);
  plus.onclick = () => { zoom++; resize(); };
  minus.onclick = () => { zoom--; resize(); };
  for (const part of [get(".regions"),get(".ticket"),get(".magnify")]) part.hidden = false;
  update();
  resize();
  new ResizeObserver(resize).observe(viewport);
  document.fonts.ready.then(layout);
})();
