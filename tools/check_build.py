#!/usr/bin/env python3
"""Assertions on the built tree that need no reference copy.

Split from check_rendered_text.py on purpose: this file answers "is the build
structurally what we promised?" (URLs, asset bytes, inline styles, no leaked
template syntax, metadata present) and needs nothing but `_site/`. The text diff
answers "is the copy still the copy?" and needs the pinned baselines. CI runs
both; a failure in either names its own cause.

Every check here fails on a specific way a build can look fine and be wrong:

  * a permalink regression silently turns nine flat URLs into directories
  * a stray file in src/public/ emits a junk index.html beside the real page
  * an asset picks up template treatment and stops being byte-identical
  * a front-matter comment above the --- fence renders a page with no <title>
    and exits 0
  * a template literal ships to the browser

Asset checks use reviewed hashes so unexpected changes to the source or
the copied assets are detected.
"""

from __future__ import annotations

import hashlib
import json
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit
from html import unescape
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SITE_DIR = REPO_ROOT / "_site"
SITE = json.loads((REPO_ROOT / "src/_data/site.json").read_text())

PAGES = [
    "index",
    "schools",
    "things-to-do",
    "community",
    "economic-development",
    "travel",
    "micron",
]

PAGES = sorted(set(PAGES) | {p.stem for p in SITE_DIR.glob("*.html")})

# SHA-256 values for reviewed passthrough assets.
EXPECTED_ASSETS = {
    "CNAME": "5f0a6310226952325b998ab487a805ff9daea543ada892ee66f00ddd8ffb0968",
    "robots.txt": "d67a1983e65e6ca4ea140495e0fc6b811b1bb1c7c534e60c5b64f57798dcb455",
    "og-image.png": "d4880f91670b06006d68068133c43d903b3fff49be1f5d7153dd92de74385696",
    "jewish-family-guide-to-syracuse.pdf":
        "914bde8bcd78925f5dfa314b5f026976176965efb200bc961e2cb15b6e78038c",
    "assets/img/CREDITS.md":
        "d29427c2640dcc8c1fb9880dbb40341176c2283c6dda0b4a45db9be4c7ae1e13",
    "assets/img/green-street-autumn.jpg":
        "3f1a20cbcd00eebc66a6d1897104e23b8ffd8c92cc4da80012bf3b24a5c5585d",
    "assets/img/round-lake-green-lakes.jpg":
        "4c257b5388f05d13c25d8d71f14062b30c4a55d877cb588aed4762c93ef91838",
    "assets/img/temple-concord-sanctuary.jpg":
        "491b31ba23b1de958fd8dc1f8f7a43921b62e5e54c246b896996a5ba60e823f1",
    "assets/img/thornden-park-lily-pond.jpg":
        "bbe1e99b229a40c61f85c3fcad098b9a0c4a1a8b6c0c10fcfa97a6da45ef1865",
    "assets/img/westcott-shade-trees.jpg":
        "b66b6731e08c74bc0ce193a83eab8fda22b91d4eb5ed56d2189899a19ca6a3b3",
}

TEMPLATE_LEFTOVER = re.compile(r"\{\{|\{%")
TITLE = re.compile(r"<title>([^<]*)</title>")
DESCRIPTION = re.compile(r'<meta name="description" content="([^"]*)"')
OG_URL = re.compile(r'property="og:url" content="([^"]*)"')
CANONICAL = re.compile(r'<link rel="canonical" href="([^"]*)"')
TWITTER_URL = re.compile(r"twitter:url", re.I)

ORIGIN = "https://jewishsyracuse.com"
HIDDEN = {"map-builder", "micron"}


def canonical_url(page: str) -> str:
    return ORIGIN + ("/" if page == "index" else f"/{page}.html")

# The social and metadata tags production carries on every page. This list is
# what shipped at 29f6a87; it is the set that has to survive.
REQUIRED_META = [
    'property="og:type"',
    'property="og:url"',
    'property="og:title"',
    'property="og:description"',
    'property="og:image"',
    'property="og:image:width"',
    'property="og:image:height"',
    'property="og:site_name"',
    'name="twitter:card"',
    'name="twitter:title"',
    'name="twitter:description"',
    'name="twitter:image"',
]

# A style attribute that sets layout or component styling. The site's inline
# attributes are all gone; a reappearing one means markup drifted back to the
# shape this build removed.
STYLE_ATTRIBUTE = re.compile(r'style="[^"]*"')


def check_flat_urls(failures: list[str]) -> None:
    for page in PAGES:
        if not (SITE_DIR / f"{page}.html").is_file():
            failures.append(f"missing flat URL: _site/{page}.html")

    # Any index.html below the root is a directory-style URL. The root one is the
    # homepage's flat URL and is the single legitimate case.
    for path in SITE_DIR.rglob("index.html"):
        relative = path.relative_to(SITE_DIR).as_posix()
        if relative != "index.html":
            failures.append(f"directory-style output: {relative}")

    for page in PAGES:
        if (REPO_ROOT / f"{page}.html").exists():
            failures.append(f"root {page}.html shadows the build")


def check_assets(failures: list[str]) -> None:
    for name, expected in EXPECTED_ASSETS.items():
        path = SITE_DIR / name
        if not path.is_file():
            failures.append(f"missing asset: {name}")
            continue
        actual = hashlib.sha256(path.read_bytes()).hexdigest()
        if actual != expected:
            failures.append(f"asset not byte-identical: {name} ({actual[:12]} != {expected[:12]})")


def check_no_inline_styles(failures: list[str]) -> None:
    total = 0
    for page in PAGES:
        path = SITE_DIR / f"{page}.html"
        if not path.is_file():
            continue
        found = STYLE_ATTRIBUTE.findall(path.read_text(errors="replace"))
        total += len(found)
        if found:
            failures.append(f"{page}.html still carries {len(found)} style= attribute(s)")
    if total == 0:
        print("PASS  zero style= attributes in the built site")


def check_metadata(failures: list[str]) -> None:
    """The canonical, structured data and social metadata agree on one URL."""
    titles: dict[str, str] = {}
    for page in PAGES:
        path = SITE_DIR / f"{page}.html"
        if not path.is_file():
            continue
        html = path.read_text(errors="replace")

        title = TITLE.search(html)
        if not title or not title.group(1).strip():
            failures.append(f"{page}.html has an empty <title>")
            continue
        titles[page] = title.group(1)
        browser_title = unescape(titles[page])
        prefix = SITE["name"] + " - "
        if page == "index":
            if browser_title != SITE["name"]:
                failures.append("Homepage title should be the site name")
        elif not browser_title.startswith(prefix) or not browser_title[len(prefix):].strip():
            failures.append(f"{page}.html should have a branded page title")
        elif page in SITE["nav"] and browser_title != prefix + SITE["nav"][page]:
            failures.append(f"{page}.html title should match its navigation label")
        if "Shalom Syracuse" in html:
            failures.append(f"{page}.html has inconsistent branding")
        image = re.search(r'property="og:image" content="([^"]*)"', html)
        if image:
            url = image.group(1)
            if not url.startswith(ORIGIN + "/") or not (SITE_DIR / url[len(ORIGIN)+1:]).is_file():
                failures.append(f"{page}.html has an invalid sharing image: {url}")

        description = DESCRIPTION.search(html)
        if not description or not description.group(1).strip():
            failures.append(f"{page}.html has an empty <meta description>")

        if TEMPLATE_LEFTOVER.search(html):
            failures.append(f"{page}.html ships unrendered template syntax")

        expected_url = canonical_url(page)
        canonical = CANONICAL.search(html)
        if not canonical:
            failures.append(f"{page}.html has no canonical")
        elif canonical.group(1) != expected_url:
            failures.append(
                f"{page}.html canonical is {canonical.group(1)!r}, expected {expected_url!r}"
            )

        og_url = OG_URL.search(html)
        if not og_url:
            failures.append(f"{page}.html has no og:url")
        elif og_url.group(1) != expected_url:
            failures.append(
                f"{page}.html og:url is {og_url.group(1)!r}, expected {expected_url!r}"
            )

        if TWITTER_URL.search(html):
            failures.append(f"{page}.html carries twitter:url, which production never had")

        for tag in REQUIRED_META:
            if tag not in html:
                failures.append(f"{page}.html is missing {tag}")

    # Nine pages sharing one title would mean per-page metadata was flattened.
    duplicates = len(titles) - len(set(titles.values()))
    if duplicates:
        failures.append(f"{duplicates} page(s) share a <title> with another page")


def check_no_junk_pages(failures: list[str]) -> None:
    """The two known traps, named so a regression is obvious in the log."""
    for junk in ("CREDITS/index.html", "public/assets/img/CREDITS/index.html", "css/tokens.css/index.html"):
        if (SITE_DIR / junk).exists():
            failures.append(f"junk page emitted at {junk}")


def check_discovery(failures: list[str]) -> None:
    expected = [canonical_url(p) for p in PAGES if p not in HIDDEN]
    try:
        locations = ET.parse(SITE_DIR / "sitemap.xml").findall(".//{*}loc")
        if sorted(node.text or "" for node in locations) != sorted(expected):
            failures.append("The sitemap must include every public page exactly once.")
    except (OSError, ET.ParseError) as error:
        failures.append(f"Invalid sitemap: {error}")

    guides = []
    for page in SITE_DIR.glob("*.html"):
        html = page.read_text()
        hidden = page.stem in HIDDEN
        if ('name="robots" content="noindex"' in html) != hidden:
            failures.append(f"Unexpected indexing policy in {page.name}")
        blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
        if len(blocks) != (0 if hidden else 1):
            failures.append(f"Unexpected structured data count in {page.name}")
            continue
        if hidden:
            continue
        url = canonical_url(page.stem)
        try:
            data = json.loads(blocks[0])
            if data["url"] != url or data["isPartOf"]["url"] != canonical_url("index"):
                failures.append(f"Incorrect structured data URL in {page.name}")
            # The reading guide excludes individual property listings.
            if not page.stem.startswith("home-"):
                guides.append(url)
                for topic in data.get("hasPart", []):
                    base, _, anchor = topic["url"].partition("#")
                    if base != url or not anchor or f'id="{anchor}"' not in html:
                        failures.append(f"Invalid section link in {page.name}: {topic['url']}")
                    guides.append(topic["url"])
        except (ValueError, KeyError, TypeError) as error:
            failures.append(f"Invalid structured data in {page.name}: {error}")

    try:
        guide = (SITE_DIR / "llms.txt").read_text()
        links = re.findall(r"\]\(([^)]+)\)", guide)
        if not guide.startswith("# " + SITE["name"] + "\n") or sorted(links) != sorted(guides):
            failures.append("llms.txt must link to every public guide and topic exactly once.")
    except OSError as error:
        failures.append(f"Cannot read llms.txt: {error}")


def check_links(failures: list[str]) -> None:
    if not SITE["showAgent"]:
        private = [SITE[key].lower() for key in ("agent", "email", "profile", "listings", "office", "broker")]
        # First names appear in the founders’ introduction. Keep brokerage details private.
        for path in SITE_DIR.rglob("*"):
            if path.suffix in {".html", ".js", ".xml", ".json", ".txt"}:
                content = path.read_text().lower()
                names = re.sub(r"matthew (?:(?:<em>)?and leah\.|&amp; leah</figcaption>)", "", content) if path.name == "index.html" else content
                if path == SITE_DIR / "index.html":
                    names = names.replace("leah is a licensed realtor and can help you buy a home if you’re interested.", "", 1)
                if re.search(r"\b" + re.escape(SITE["agent"].split()[0].lower()) + r"\b", names):
                    failures.append(f"Agent name visible in {path.relative_to(SITE_DIR)}")
                if any(value in content for value in private):
                    failures.append(f"Agent information visible in {path.relative_to(SITE_DIR)}")
    for page in SITE_DIR.glob("*.html"):
        raw = page.read_text()
        if "&lt;svg" in raw or raw.count("<h1") != 1 or "[Agent Name]" in raw:
            failures.append(f"Check headings, icons and placeholders in {page.name}")
        links = re.findall(r'\s(?:href|src|data-url)="([^"]*)"', raw)
        for group in re.findall(r'\ssrcset="([^"]*)"', raw):
            links.extend(item.split()[0] for item in group.split(","))
        for href in set(links):
            target = urlsplit(unescape(href))
            if target.scheme in ("https", "mailto", "tel"):
                continue
            if target.path == "index.html":
                failures.append(f"Use ./ for the homepage in {page.name}: {href}")
            path = SITE_DIR / ("index.html" if target.path == "./" else target.path or page.name)
            if target.scheme or target.netloc or not href or not path.is_file():
                failures.append(f"Broken local link in {page.name}: {href}")
            elif target.fragment and "=" not in target.fragment and path.suffix == ".html":
                if f'id="{target.fragment}"' not in path.read_text():
                    failures.append(f"Missing anchor in {page.name}: {href}")


def main() -> int:
    if not SITE_DIR.is_dir():
        print("_site/ does not exist; run npm run build", file=sys.stderr)
        return 1

    failures: list[str] = []
    check_flat_urls(failures)
    check_assets(failures)
    check_links(failures)
    check_no_inline_styles(failures)
    check_metadata(failures)
    check_discovery(failures)
    check_no_junk_pages(failures)

    if failures:
        print(f"\n{len(failures)} problem(s):")
        for failure in failures:
            print(f"  - {failure}")
        return 1
    print(f"PASS  {len(PAGES)} flat URLs, {len(EXPECTED_ASSETS)} byte-identical assets, metadata present")
    return 0


if __name__ == "__main__":
    sys.exit(main())
