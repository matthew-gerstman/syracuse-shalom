"use strict";
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const usd = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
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

for (const section of all(".calendar")) {
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  let shown = 0;
  for (const link of all("[data-date]", section)) {
    if (link.dataset.date >= today && shown < Number(section.dataset.limit)) {
      link.hidden = false;
      shown++;
    }
  }
  if (!shown)
    one(".note", section).textContent =
      "Open the Federation calendar for current dates, registration and meeting times.";
}
function link(label, url) {
  const a = document.createElement("a");
  a.className = "link";
  a.textContent = label;
  a.href = url;
  return a;
}
for (const section of all(".inventory")) {
  const search = one("[data-search]", section),
    root = search.href;
  function select(b) {
    const limit = Number(b.dataset.max);
    all("[data-max]", section).forEach((c) =>
      c.setAttribute("aria-pressed", String(c === b)),
    );
    const homes = all("[data-price]", section);
    for (const h of homes)
      h.hidden = limit > 0 && Number(h.dataset.price) > limit;
    const ceiling = limit ? " up to " + usd(limit) : " at all prices";
    search.href = root + (limit ? "/price-na-" + limit : "");
    const showing = one("[data-showing]", section);
    if (showing) showing.href =
      "agent.html?reason=showing" + (limit ? "&budget=" + limit : "");
    const empty = homes.length && homes.every((h) => h.hidden);
    one("[data-search-note]", section).textContent =
      (empty ? "No featured homes in this price range. " : "") +
      "Browse current county listings" +
      ceiling +
      " on Realtor.com.";
  }
  for (const b of all("[data-max]", section)) b.onclick = () => select(b);
}
function saveLink(form, read) {
  const button = one("[data-share]"),
    message = one("[data-message]");
  button.onclick = async () => {
    const url = new URL(location.href);
    url.search = "";
    url.hash = new URLSearchParams(read()).toString();
    try {
      await navigator.clipboard.writeText(url.href);
      message.textContent =
        "Link copied. Anyone with the link can see these entries.";
    } catch {
      message.textContent = "Copy this link to share your entries. " + url.href;
    }
  };
  form.addEventListener("input", () => (message.textContent = ""));
}
for (const b of all("[data-print]")) b.onclick = () => window.print();
const hash = new URLSearchParams(location.hash.slice(1));
const planner = one("#planner");
if (planner) {
  const arrange = one("[data-arrange]");
  const checks = all("input", planner);
  if (hash.has("season")) {
    for (const input of checks) input.checked = hash.has(input.name);
    if (all("option", planner).some((o) => o.value === hash.get("season")))
      planner.elements.season.value = hash.get("season");
  } else {
    planner.elements.season.selectedIndex = Math.floor(
      ((new Date().getMonth() + 9) % 12) / 3,
    );
    if (params.get("shabbat") === "1") planner.elements.shabbat.checked = true;
  }
  const read = () => Object.fromEntries(new FormData(planner));
  function plan() {
    const x = read(),
      list = one("#itinerary"),
      planNotes = [];
    const directions = one("[data-directions]");
    directions.replaceChildren();
    function mapStop(name) {
      directions.append(
        link(
          "Map · " + name + " ↗",
          "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(name + ", NY"),
        ),
      );
    }
    list.replaceChildren();
    function add(day, txt, path) {
      const a = document.createElement("a"),
        date = document.createElement("strong"),
        description = document.createElement("span");
      date.textContent = day;
      description.textContent = txt;
      a.href = path.startsWith("https://") ? path : path + ".html";
      a.append(date, description, "↗");
      list.append(a);
      planNotes.push(day + " — " + txt);
    }
    if (x.school)
      add(
        "Friday morning",
        "Visit a school by appointment while classes are in session.",
        "schools",
      );
    add(
      "Friday afternoon",
      x.shabbat
        ? "Pick up groceries and check in well before sundown. Print your walking route."
        : "Check in, then walk a few streets in the area you’re considering.",
      x.shabbat ? "kosher" : "neighborhoods",
    );
    if (x.jewish || x.shabbat)
      add(
        "Friday evening",
        "Confirm a Shabbat meal or service in advance.",
        "shabbat",
      );
    if (x.shabbat)
      add(
        "Saturday",
        "Keep the day open for services, meals and a walk near your lodging.",
        "congregations",
      );
    const day = x.shabbat ? "Sunday" : "Saturday";
    const sunday = () => {
      add(
        "Sunday morning",
        x.houses
          ? "Check open house times and walk the blocks around each home you saved."
          : "Have coffee and try the route to work or school.",
        x.houses ? "homes" : "neighborhoods",
      );
    };
    if (x.shabbat) sunday();
    if (x.park) {
      const [park, activity, guide] = {
        Spring: [
          "Thornden Park",
          "Look for the first blooms at Thornden Park.",
          "outdoors",
        ],
        Summer: [
          "Green Lakes State Park",
          "Follow the trail to Round Lake at Green Lakes.",
          "outdoors",
        ],
        Fall: [
          "LaFayette",
          "Check the harvest report and pick apples near LaFayette.",
          "autumn",
        ],
        Winter: [
          "Highland Forest",
          "Check snow conditions for a walk at Highland Forest.",
          "climate",
        ],
      }[x.season];
      add(
        day +
          (x.shabbat
            ? x.houses
              ? " after house tours"
              : " after coffee"
            : " morning"),
        activity,
        guide,
      );
      mapStop(park);
    }
    if (x.kids) {
      add(
        day + (x.shabbat && x.park ? " afternoon" : " midday"),
        "Choose a hands-on exhibit at the MOST in Armory Square.",
        "family-days",
      );
      mapStop("MOST Syracuse");
    }
    if (x.retro) {
      add(
        day + (x.kids ? " after the museum" : " afternoon"),
        "Browse the record bins and vintage game shops downtown.",
        "retro",
      );
      mapStop("The Sound Garden Syracuse");
    }
    if (x.dinner) {
      add(
        day + " evening",
        "Choose dinner and drinks in Armory or Hanover Square.",
        "date-night",
      );
      mapStop("Armory Square Syracuse");
    }
    if (!x.shabbat) {
      if (!x.park && !x.kids && !x.retro)
        add(
          "Saturday",
          "Check the weekend calendar for a show, game or festival.",
          planner.dataset.eventsUrl,
        );
      sunday();
    }
    if (arrange) arrange.href =
      "agent.html?reason=" +
      (x.houses ? "both" : "visit") +
      "#plan=" +
      encodeURIComponent(x.season + " weekend\n" + planNotes.join("\n"));
  }
  plan();
  planner.onchange = plan;
  saveLink(planner, read);
}
const contact = one("#contact");
if (contact) {
  const fields = contact.elements;
  if (["both", "question", "showing", "visit"].includes(params.get("reason")))
    fields.reason.value = params.get("reason");
  fields.message.value = (
    hash.get("plan") ||
    params.get("home") ||
    (Number(params.get("budget"))
      ? "I’m looking for homes up to " + usd(Number(params.get("budget"))) + "."
      : "")
  ).slice(0, 1000);
  const request = {
    visit: "I’d like to arrange a tour of Syracuse.",
    showing: "I’d like to see homes in the Syracuse area.",
    both: "I’d like to plan a tour of Syracuse and see a few homes.",
    question: "I have a question about moving to Syracuse.",
  };
  const body = () =>
    [
      "Hi " + contact.dataset.name.split(" ")[0] + ",",
      request[fields.reason.value],
      fields.dates.value && "Possible dates: " + fields.dates.value,
      fields.message.value,
      "Thank you,",
      fields.name.value,
      fields.email.value,
    ]
      .filter(Boolean)
      .join("\r\n");
  const message = one("[data-message]", contact);
  contact.onsubmit = (e) => {
    e.preventDefault();
    location.href =
      "mailto:" +
      contact.dataset.email +
      "?subject=" +
      encodeURIComponent(
        "Syracuse · " + fields.reason.selectedOptions[0].textContent,
      ) +
      "&body=" +
      encodeURIComponent(body());
    message.textContent =
      "Send the draft in your email app. If it didn’t open, copy the message and email " +
      contact.dataset.email +
      ".";
  };
  one("[data-copy]", contact).onclick = async () => {
    try {
      await navigator.clipboard.writeText(body());
      message.textContent =
        "Copied. Email it to " + contact.dataset.email + ".";
    } catch {
      message.textContent = body();
    }
  };
}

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
