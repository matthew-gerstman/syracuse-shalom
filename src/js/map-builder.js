"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const map = window.syracuseMap;
  const original = JSON.parse($("map-presets").textContent);
  const page = $("map-page"), form = $("map-settings");
  const fields = form.elements;
  const status = text => { $("builder-message").textContent = text; };
  const drafts = structuredClone(original);
  const storageKey = "syracuse-map-drafts-v1";
  let phone = false, storage = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    for (const key of Object.keys(original)) {
      if (saved[key]?.base === JSON.stringify(original[key])) drafts[key] = saved[key].draft;
    }
  } catch { storage = false; }

  function checkbox(group, key, text) {
    const label = document.createElement("label");
    label.className = "check";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = key;
    input.name = group;
    label.append(input, text);
    $("builder-" + group).append(label);
  }
  for (const [key, text] of Object.entries(map.layers)) {
    checkbox("layers", key, text);
    checkbox("filters", key, text);
  }
  const overrides = new Map();
  for (const p of [...map.catalog].sort((a,b)=>a.title.localeCompare(b.title))) {
    const label = document.createElement("label");
    const select = document.createElement("select");
    select.add(new Option("Default",""));
    select.add(new Option("Show","include"));
    select.add(new Option("Hide","exclude"));
    label.append(p.title, select);
    $("place-overrides").append(label);
    overrides.set(p.id,select);
  }

  function refresh() {
    const config = drafts[page.value];
    for (const key of ["center","mobileCenter"]) {
      const field = fields[key];
      field.replaceChildren();
      if (key === "mobileCenter") field.add(new Option("Inherit",""));
      if (Array.isArray(config[key])) field.add(new Option("Custom position","custom"));
      for (const [id,[name]] of Object.entries(map.centers)) field.add(new Option(name,id));
      for (const place of [...map.areas,...map.catalog]) field.add(new Option(place.title || place.name,place.id));
      field.value = Array.isArray(config[key]) ? "custom" : config[key] || "";
    }
    const values = {mobileZoom:"",district:"",selection:"schools",height:"regular",labels:"auto",iconSize:1,...config};
    for (const key of ["zoom","mobileZoom","district","selection","height","labels","iconSize","boundaries"]) fields[key].value = values[key];
    for (const key of ["eruv","controls","changeBoundaries"]) fields[key].checked = Boolean(config[key]);
    fields.districtPicker.checked = config.districtPicker !== false;
    fields.toggleEruv.checked = config.toggleEruv !== false;
    for (const key of ["layers","filters"]) {
      for (const input of fields[key]) input.checked = !config[key] || config[key].includes(input.value);
    }
    for (const [id,select] of overrides) {
      select.value = config.exclude?.includes(id) ? "exclude" : config.include?.includes(id) ? "include" : "";
      select.closest("label").hidden = config.boundaries === "districts" && map.catalog.find(p => p.id === id).layer === "school";
    }
    $("filter-options").hidden = !config.controls;
    $("district-settings").hidden = config.boundaries !== "districts";
    map.render(config);
    const saved = {};
    for (const [key,draft] of Object.entries(drafts)) {
      const base = JSON.stringify(original[key]);
      if (base !== JSON.stringify(draft)) saved[key] = {base,draft};
    }
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch { storage = false; }
    status(!storage ? "Browser storage unavailable. Download your changes before leaving." :
      saved[page.value] ? "Draft saved in this browser." : "Showing project settings.");
  }
  form.onchange = event => {
    const config = drafts[page.value];
    for (const key of ["boundaries","center","zoom","mobileCenter","mobileZoom","labels","height","district","selection"]) {
      if (fields[key].value === "custom") continue;
      if (fields[key].value) config[key] = fields[key].value;
      else delete config[key];
    }
    for (const key of ["eruv","controls","changeBoundaries","toggleEruv","districtPicker"]) config[key] = fields[key].checked;
    config.iconSize = Number(fields.iconSize.value);
    for (const key of ["layers","filters"]) config[key] = [...fields[key]].filter(i=>i.checked).map(i=>i.value);
    for (const key of ["include","exclude"]) config[key] = [...overrides].filter(([,el])=>el.value===key).map(([id])=>id);
    if (config.boundaries !== "districts") {
      delete config.district;
      delete config.selection;
    } else if (event.target.name === "layers" && event.target.value === "school") {
      config.selection = event.target.checked ? "schools" : "highlight";
    } else if (config.selection !== "highlight" && !config.layers.includes("school")) {
      config.layers.push("school");
    }
    refresh();
  };
  page.onchange = refresh;
  $("reset-map").onclick = () => {
    drafts[page.value] = structuredClone(original[page.value]);
    refresh();
  };
  function setPhone(enabled) {
    phone = enabled;
    document.querySelector(".builder-frame").classList.toggle("phone",phone);
    $("phone-view").setAttribute("aria-pressed",phone);
    $("wide-view").setAttribute("aria-pressed",!phone);
    map.render(drafts[page.value]);
  }
  $("phone-view").onclick = () => setPhone(true);
  $("wide-view").onclick = () => setPhone(false);
  $("take-view").onclick = () => {
    const view = map.view();
    if (!view) return status("Wait for the map to finish loading.");
    const config = drafts[page.value];
    if (view.district) config.district = view.district;
    else {
      delete config.district;
      config[phone ? "mobileCenter" : "center"] = view.center;
      config[phone ? "mobileZoom" : "zoom"] = view.zoom;
    }
    refresh();
  };

  const filename = "mapPresets.json";
  const json = () => JSON.stringify(drafts, null, 2) + "\n";
  $("export-maps").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([json()], {type:"application/json"}));
    a.download = filename;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  if (window.showOpenFilePicker) $("save-maps").hidden = false;
  let lastWrite;
  $("save-maps").onclick = async () => {
    try {
      const [handle] = await window.showOpenFilePicker({types:[{description:"Map presets",accept:{"application/json":[".json"]}}]});
      const current = JSON.stringify(JSON.parse(await (await handle.getFile()).text()));
      if (handle.name !== filename || (current !== JSON.stringify(original) && current !== lastWrite)) {
        return status("Choose the matching src/_data/mapPresets.json file. If it changed, reload the project first.");
      }
      const output = json();
      const writer = await handle.createWritable();
      await writer.write(output);
      await writer.close();
      lastWrite = JSON.stringify(JSON.parse(output));
      status("Saved all map settings to mapPresets.json. Rebuild to apply them.");
    } catch (e) {
      if (e.name !== "AbortError") status("Couldn’t write the project file. Download the JSON instead.");
    }
  };
  refresh();
})();
