#!/usr/bin/env python3
"""Check the nine original URLs against reviewed copy, excluding live data.
Refresh after reviewing editorial changes with --refresh-baseline --from _site.
"""

from __future__ import annotations

import argparse
import difflib
import html
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
BASELINE_DIR = REPO_ROOT / "tools" / "baseline"
SITE_DIR = REPO_ROOT / "_site"

PAGES = [
    "index",
    "agent",
    "schools",
    "climate",
    "community",
    "cost-of-living",
    "micron",
    "neighborhoods",
    "visit",
]

SCRIPT_STYLE = re.compile(r"<(script|style)\b[^>]*>.*?</\1>", re.S | re.I)
TAG = re.compile(r"<[^>]+>")
TEMPLATE_LEFTOVER = re.compile(r"\{\{|\{%")


def rendered_text(path: Path) -> str:
    """Visible words of a page: tags and script/style bodies removed, whitespace
    collapsed. Entities are unescaped so ``&amp;`` and ``&`` compare equal."""
    raw = path.read_text(errors="replace")
    raw = SCRIPT_STYLE.sub(" ", raw)
    raw = re.sub(r'<a class="event"[^>]*>.*?</a>', '', raw, flags=re.S)
    raw = re.sub(r'<a\s[^>]*data-price="[^"]*"[^>]*>.*?</a>', '', raw, flags=re.S)
    raw = TAG.sub(" ", raw)
    return " ".join(html.unescape(raw).split())


def diff_page(name: str, expected: str, actual: str) -> list[str]:
    expected_words = expected.split()
    actual_words = actual.split()
    if expected_words == actual_words:
        return []

    problems: list[str] = []
    removed_total: list[str] = []
    added_total: list[str] = []

    matcher = difflib.SequenceMatcher(None, expected_words, actual_words, autojunk=False)
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        removed_total.extend(expected_words[i1:i2])
        added_total.extend(actual_words[j1:j2])

    removed = " ".join(removed_total)
    added = " ".join(added_total)

    if removed:
        problems.append(f"  - {removed!r}")
    if added:
        problems.append(f"  + {added!r}")
    return problems


def check_flat_urls(report_failures: list[str]) -> None:
    """Criterion 1: nine flat filenames, no directory-style output, no shadowing."""
    if not SITE_DIR.is_dir():
        report_failures.append("_site/ does not exist; run npm run build")
        return

    for page in PAGES:
        if not (SITE_DIR / f"{page}.html").is_file():
            report_failures.append(f"missing flat URL: _site/{page}.html")

    # Any directory holding an index.html is a directory-style URL. The site
    # root's own index.html is the one legitimate case -- it is the flat URL for
    # the homepage -- so it is skipped by name, and only by that exact path.
    for path in SITE_DIR.rglob("index.html"):
        relative = path.relative_to(SITE_DIR).as_posix()
        if relative == "index.html":
            continue
        report_failures.append(f"directory-style output: {relative}")

    for page in PAGES:
        if (REPO_ROOT / f"{page}.html").exists():
            report_failures.append(f"root {page}.html still exists and shadows the build")


def check_no_template_leftovers(report_failures: list[str]) -> None:
    """Criterion 8: no unrendered template syntax in published output."""
    if not SITE_DIR.is_dir():
        return
    for path in SITE_DIR.rglob("*.html"):
        leftover = TEMPLATE_LEFTOVER.search(path.read_text(errors="replace"))
        if leftover:
            report_failures.append(
                f"{path.relative_to(SITE_DIR).as_posix()} ships {leftover.group(0)!r}"
            )


def refresh_baseline(source: Path) -> int:
    BASELINE_DIR.mkdir(parents=True, exist_ok=True)
    for page in PAGES:
        origin = source / f"{page}.html"
        if not origin.is_file():
            print(f"missing {origin}; cannot refresh baseline")
            return 1
        (BASELINE_DIR / f"{page}.txt").write_text(rendered_text(origin) + "\n")
    print(f"baseline refreshed from {source} into tools/baseline/")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh-baseline", action="store_true")
    parser.add_argument("--from", dest="source", type=Path, help="built site directory")
    parser.add_argument(
        "--urls-only",
        action="store_true",
        help="run just the URL and template-syntax guards, skipping the text diff",
    )
    args = parser.parse_args()

    if args.refresh_baseline:
        if args.source is None:
            parser.error("--refresh-baseline needs --from <built directory>")
        return refresh_baseline(args.source)

    if args.urls_only:
        failures: list[str] = []
        check_flat_urls(failures)
        check_no_template_leftovers(failures)
        for page in PAGES:
            if not (SITE_DIR / f"{page}.html").is_file():
                continue
            text = rendered_text(SITE_DIR / f"{page}.html")
            if not text:
                failures.append(f"{page}.html rendered to empty text")
        if failures:
            for failure in failures:
                print(f"  - {failure}")
            return 1
        print("URLs clean, no unrendered template syntax, every page has text")
        return 0

    failures: list[str] = []

    for page in PAGES:
        baseline = BASELINE_DIR / f"{page}.txt"
        built = SITE_DIR / f"{page}.html"
        if not baseline.is_file():
            failures.append(f"no baseline for {page}; run --refresh-baseline")
            continue
        if not built.is_file():
            failures.append(f"no built page for {page}.html")
            continue

        expected = baseline.read_text().strip()
        actual = rendered_text(built)
        if not actual:
            # The front-matter trap: a comment above the --- fence silently
            # disables metadata and the page still exits 0.
            failures.append(f"{page}.html rendered to empty text")
            continue

        problems = diff_page(page, expected, actual)
        kind = "identical" if expected == actual else "DRIFT"
        print(f"{page:16s} {len(actual.split()):5d} words  {kind}")
        for problem in problems:
            print(problem)
            failures.append(f"{page}.html {problem.strip()}")

    print()
    check_flat_urls(failures)
    check_no_template_leftovers(failures)

    if failures:
        print(f"{len(failures)} problem(s):")
        for failure in failures:
            print(f"  - {failure}")
        return 1
    print("rendered text matches the reviewed baseline; flat URLs clean")
    return 0


if __name__ == "__main__":
    sys.exit(main())
