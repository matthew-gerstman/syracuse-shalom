"use strict";
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
// Local file previews don't have a server to resolve the directory index.
if (location.protocol === "file:") {
  for (const link of all('a[href="./"], a[href^="./#"]')) {
    link.href = "index.html" + link.hash;
  }
}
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
  const switchColumn = one(".district-switch", scroll.parentElement);
  function updateScrollHints() {
    const below = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight;
    const overflow = scroll.scrollWidth - scroll.clientWidth;
    const right = overflow - scroll.scrollLeft;
    scroll.style.setProperty("--fade-bottom", Math.min(36, Math.max(0, below)) + "px");
    scroll.style.setProperty("--fade-right", Math.min(28, Math.max(0, right)) + "px");
    switchColumn.toggleAttribute("hidden", overflow <= 0);
    const label = right > scroll.scrollLeft ? "Graduation rates →" : "← Niche grades";
    if (switchColumn.textContent !== label) switchColumn.textContent = label;
  }
  switchColumn.onclick = () => {
    const end = scroll.scrollWidth - scroll.clientWidth;
    scroll.scrollLeft = scroll.scrollLeft < end / 2 ? end : 0;
  };
  scroll.addEventListener("scroll", updateScrollHints, { passive: true });
  const resize = new ResizeObserver(updateScrollHints);
  resize.observe(scroll);
  resize.observe(table);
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
