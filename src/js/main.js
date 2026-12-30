"use strict";
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const menu = one(".menu"),
  nav = one("nav");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
matchMedia("(max-width: 850px)").addEventListener("change", () =>
  toggleMenu(false),
);
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

for (const table of all(".district-scroll table")) {
  const scroll = table.parentElement;
  function updateFade() {
    const remaining = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight;
    scroll.style.setProperty("--fade", Math.min(36, Math.max(0, remaining)) + "px");
  }
  scroll.addEventListener("scroll", updateFade, { passive: true });
  new ResizeObserver(updateFade).observe(scroll);
  const body = table.tBodies[0];
  const rows = [...body.rows];
  const headers = [...table.tHead.rows[0].cells];
  // The initial table is sorted by Niche grade, highest first.
  const grades = [...new Set(rows.map(row => row.cells[1].textContent.trim()))].reverse();
  function value(row, index) {
    const cell = row.cells[index];
    const text = cell.textContent.trim();
    if (index === 0) return text;
    if (index === 1) return grades.indexOf(text);
    if (index === 2) return cell.dataset.score ? Number(cell.dataset.score) : null;
    return parseInt(text, 10);
  }
  headers.forEach((header, index) => {
    one("button", header).onclick = () => {
      const current = header.getAttribute("aria-sort");
      const ascending = current ? current === "descending" : index === 0;
      for (const th of headers) {
        th.removeAttribute("aria-sort");
      }
      header.setAttribute("aria-sort", ascending ? "ascending" : "descending");
      const sorted = [...rows].sort((a, b) => {
        const x = value(a, index), y = value(b, index);
        if (x === null || y === null) return Number(x === null) - Number(y === null);
        return (ascending ? 1 : -1) * (index ? x - y : x.localeCompare(y));
      });
      body.append(...sorted);
      table.parentElement.scrollTop = 0;
    };
  });
}

const grid = one("#cost .houses");
if (grid) {
  const cards = Array.from(grid.children);
  const [district, sort] = all("#cost select");
  for (const name of [...new Set(cards.map(card => card.dataset.district))].sort()) {
    district.add(new Option(name, name));
  }
  function refresh() {
    const key = sort.selectedIndex === 2 ? "area" : "price";
    const direction = sort.selectedIndex === 0 ? 1 : -1;
    cards.sort((a, b) => direction * (a.dataset[key] - b.dataset[key]));
    let count = 0;
    for (const card of cards) {
      card.hidden = !!district.value && district.value !== card.dataset.district;
      if (!card.hidden) count++;
      grid.append(card);
    }
    one("#sale-count").textContent = count + (count === 1 ? " home" : " homes");
    grid.classList.toggle("full", count === cards.length);
  }
  district.onchange = sort.onchange = refresh;
  refresh();
}
