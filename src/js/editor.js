const form = document.querySelector("#property");
const select = (selector) => document.querySelector(selector);
const notify = (message) => (select("[data-message]").textContent = message);
const key = "syracuse-catalog-draft";
const published = JSON.parse(select("#initial").content.textContent);
const localKeys = new Set(
  select("#local-keys").content.textContent.trim().split(/\s+/),
);
let homes = published;
try {
  const draft = JSON.parse(localStorage.getItem(key));
  if (draft) {
    const saved = Array.isArray(draft) ? draft : draft.items;
    validate(saved, localKeys);
    const differs = JSON.stringify(published) !== JSON.stringify(saved);
    const warning =
      draft.base !== JSON.stringify(published)
        ? "The published catalog has changed. Review it before replacing it. "
        : "";
    if (
      differs &&
      confirm(
        warning +
          "Restore the local draft? Cancel opens the published version.",
      )
    )
      homes = saved;
  }
} catch {
  notify("Local drafts are unavailable. Use Download JSON to keep a copy.");
}
const json = () => JSON.stringify(homes, null, 2) + "\n";
let current = -1;
function show() {
  const container = select("[data-existing]");
  container.replaceChildren();
  homes.forEach((h, i) => {
    const b = document.createElement("button");
    b.textContent = h.address + " · " + h.status;
    b.onclick = () => {
      form.reset();
      current = i;
      for (const field of form.elements) {
        if (Object.hasOwn(h, field.name))
          field.value =
            field.name === "images" ? h.images.join("\n") : h[field.name];
      }
      select("[data-delete]").hidden = false;
    };
    container.append(b);
  });
}
function save(next) {
  validate(next, localKeys);
  homes = next;
  form.reset();
  show();
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ base: JSON.stringify(published), items: homes }),
    );
    notify("Draft saved on this device. Publish through GitHub when ready.");
  } catch {
    notify("Updated in this tab only. Download a copy before closing.");
  }
}
form.onreset = () => {
  current = -1;
  select("[data-delete]").hidden = true;
};
form.onsubmit = (e) => {
  e.preventDefault();
  const item = Object.fromEntries(new FormData(form));
  item.images = item.images.trim().split(/\s+/);
  for (const k of ["price", "tax", "sqft", "beds", "baths"])
    item[k] = Number(item[k]);
  const copy = homes.slice();
  copy[current < 0 ? copy.length : current] = item;
  try {
    save(copy);
  } catch (error) {
    notify(error.message);
  }
};
select("[data-delete]").onclick = () => {
  if (current >= 0 && confirm("Remove this property from the draft?"))
    save(homes.filter((_, i) => i !== current));
};
select("[data-export]").onclick = async () => {
  try {
    await navigator.clipboard.writeText(json());
    notify("Catalog copied.");
  } catch {
    notify("Clipboard blocked. Use Download JSON instead.");
  }
};
select("[data-download]").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([json()], { type: "application/json" }),
  );
  a.download = "homes.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
select("[data-import]").onchange = async (e) => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    if (confirm("Replace this draft with the imported catalog?")) save(data);
  } catch (error) {
    notify(error.message);
  }
};
show();
