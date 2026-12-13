#!/usr/bin/env python3
"""Static assertions for the shared token source, tools/tokens.json.

Why these look at the source and not the output
-----------------------------------------------
A generator with fourteen hardcoded hexes renders a byte-identical guide PDF.
So comparing the PDF hash proves the guide did not change, and proves nothing
about whether the guide reads the tokens. That is a false pass: the two
criteria fight over one check. The claims below are therefore asserted against
the generator's source and the token file, which is the only way to falsify
them. The PDF hash is a separate, additional check -- see ``--verify-pdf``.

Checks
------
1. tools/build_guide.py holds zero hex colour literals.
2. tools/build_guide.py loads tokens.json, and every ``%(name)s`` placeholder it
   formats has a value in the token file -- so a renamed key fails loudly here
   instead of silently emitting a broken stylesheet.
3. tokens.json defines the three sections and the guide palette.
4. No ``--navy*`` / ``--gold*`` token is defined anywhere, and none is defined
   as an alias of a Green Lakes token.

Exit code 0 when every check passes, 1 otherwise.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
TOKENS_PATH = REPO_ROOT / "tools" / "tokens.json"
GENERATOR_PATH = REPO_ROOT / "tools" / "build_guide.py"
GUIDE_PDF = REPO_ROOT / "jewish-family-guide-to-syracuse.pdf"

# The guide PDF as committed to production. Byte-identity is the promise that
# rewiring the generator changed no pixel; see --verify-pdf. Page count is
# asserted by the generator itself, which exits non-zero on overflow.
EXPECTED_PDF_SHA256 = "4b3295f784bab6a81974277b820edbbb8d0ebafb4e04382388da7253e7b94487"

SKIP_DIRS = {"design", ".git", "node_modules", "_site", "__pycache__", ".venv"}
SCANNED_SUFFIXES = {".css", ".html", ".njk", ".js", ".py", ".json", ".md", ".yml", ".yaml"}

# This file names the patterns it forbids, so it matches its own scan. Skipping
# it keeps the assertions about the codebase rather than about the test.
SKIP_FILES = {Path(__file__).resolve()}

# A hex colour literal, told apart from prose that happens to start with a hash.
#
# Six and eight digits are unambiguous: no rank or count is written that way, so
# any match is a colour. Three and four digits collide with prose -- "#216 of
# 10,449 districts nationally" is a rank, not a colour -- so those count only in
# a CSS value position, where the literal is closed by ";", ",", ")" or "}".
# Two-digit matches ("#28 of 597") are not valid hex colours at all.
HEX_COLOUR = re.compile(r"#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6})\b|#(?:[0-9a-fA-F]{3,4})(?=\s*[;,)}])")

# A legacy token definition: a custom property named navy-* or gold-*, as in
# the :root block that styles.css used to carry.
LEGACY_DEFINITION = re.compile(r"(--(?:navy|gold)[a-z0-9-]*)\s*:")
LEGACY_REFERENCE = re.compile(r"var\(\s*(--(?:navy|gold)[a-z0-9-]*)\s*\)")

PLACEHOLDER = re.compile(r"%\((\w+)\)s")

# The hue families that define each palette, lowercased. Used to catch one
# palette's accent leaking into the other.
NAVY_GOLD_HEXES = {
    "#1b3a6b", "#2d5aa8", "#0f2244",              # navy, navy-light, navy-dark
    "#c9a84c", "#e5c96c", "#9b7d30",              # gold, gold-light, gold-dark
}
LAKE_HEXES = {
    "#123b31", "#10352f", "#fbf8ef", "#e9eddf", "#ffda97", "#964019",
}


class Report:
    """Collects failures so one run shows every problem, not just the first."""

    def __init__(self) -> None:
        self.failures: list[str] = []

    def check(self, passed: bool, ok: str, bad: str) -> bool:
        print(f"{'PASS' if passed else 'FAIL'}  {ok if passed else bad}")
        if not passed:
            self.failures.append(bad)
        return passed

    def fail(self, message: str) -> None:
        print(f"FAIL  {message}")
        self.failures.append(message)


def load_tokens() -> dict:
    return json.loads(TOKENS_PATH.read_text())


def check_generator_has_no_hex(report: Report, source: str) -> None:
    matches = sorted(set(HEX_COLOUR.findall(source)))
    report.check(
        not matches,
        "build_guide.py holds 0 hex colour literals",
        f"build_guide.py holds {len(matches)} hex colour literal(s): {', '.join(matches)}"
        " -- they belong in tokens.json under `guide`",
    )


def check_generator_reads_tokens(report: Report, source: str, tokens: dict) -> None:
    loaded = "tokens.json" in source and "TOKENS_PATH" in source
    if not report.check(
        loaded,
        "build_guide.py loads tools/tokens.json",
        "build_guide.py never mentions tokens.json / TOKENS_PATH -- the palette is"
        " still hardcoded even if this file holds no hexes",
    ):
        return

    guide = tokens.get("guide", {})
    figures = tokens.get("figures", {})
    # The stylesheet's format dict is {"head": ..., "foot": ..., **GUIDE}.
    available = {"head", "foot"} | set(guide)
    placeholders = sorted(set(PLACEHOLDER.findall(source)))
    unresolved = [name for name in placeholders if name not in available]

    report.check(
        not unresolved,
        f"all {len(placeholders)} stylesheet placeholders resolve from tokens.json",
        f"stylesheet placeholders with no token: {', '.join(unresolved)}"
        f" -- available: head, foot, {', '.join(sorted(guide))}",
    )

    used_figures = sorted(set(re.findall(r"\u00ab([a-z0-9_]+)\u00bb", source)))
    missing = [name for name in used_figures if name not in figures]
    report.check(
        not missing,
        f"all {len(used_figures)} figure placeholders resolve from tokens.json",
        f"figure placeholders with no value in figures: {', '.join(missing)}",
    )


def check_token_sections(report: Report, tokens: dict) -> None:
    for section in ("site", "dark", "guide", "figures"):
        present = isinstance(tokens.get(section), dict) and bool(tokens[section])
        report.check(
            present,
            f"tokens.json defines a non-empty `{section}` section",
            f"tokens.json is missing a non-empty `{section}` section",
        )

    report.check(
        set(tokens.get("dark", {})) == set(tokens.get("site", {})),
        "light and dark palettes provide matching properties",
        "light and dark palettes must provide the same properties",
    )

    # Two palettes are intentional: Green Lakes for the site, navy/gold for the
    # print guide. The invariant that matters is that neither palette carries the
    # other's signature hues -- that is what a copy-paste between them looks like.
    # Body-grey and paper-white are shared on purpose: both documents sit on the
    # same neutral ground, and requiring two names for #4A5568 would be worse.
    site, guide = tokens.get("site", {}), tokens.get("guide", {})
    navy_gold_in_site = sorted(
        name for name, value in site.items()
        if isinstance(value, str) and value.lower() in NAVY_GOLD_HEXES
    )
    report.check(
        not navy_gold_in_site,
        "the site palette carries no navy/gold hex",
        f"site palette holds navy/gold values: {', '.join(navy_gold_in_site)}"
        " -- that lands Green Lakes on a navy accent, which is the failure this"
        " whole child exists to prevent",
    )

    lake_in_guide = sorted(
        name for name, value in guide.items()
        if isinstance(value, str) and value.lower() in LAKE_HEXES
    )
    report.check(
        not lake_in_guide,
        "the guide palette carries no Green Lakes hex",
        f"guide palette holds Green Lakes values: {', '.join(lake_in_guide)}"
        " -- the guide PDF must stay byte-identical, so its palette cannot drift",
    )


def iter_sources() -> list[Path]:
    paths: list[Path] = []
    for path in REPO_ROOT.rglob("*"):
        if not path.is_file() or path.suffix not in SCANNED_SUFFIXES:
            continue
        if path.resolve() in SKIP_FILES:
            continue
        if any(part in SKIP_DIRS for part in path.relative_to(REPO_ROOT).parts):
            continue
        paths.append(path)
    return sorted(paths)


def check_no_legacy_tokens(report: Report) -> None:
    definitions: list[str] = []
    references: list[str] = []

    for path in iter_sources():
        relative = path.relative_to(REPO_ROOT)
        text = path.read_text(errors="replace")
        for match in LEGACY_DEFINITION.finditer(text):
            line = text[: match.start()].count("\n") + 1
            definitions.append(f"{relative}:{line} defines {match.group(1)}")
        for match in LEGACY_REFERENCE.finditer(text):
            references.append(f"{relative}: {match.group(1)}")

    report.check(
        not definitions,
        "no --navy* / --gold* token is defined anywhere in the repo",
        "--navy / --gold still defined (an alias keeps the authoring habit alive):\n  "
        + "\n  ".join(definitions),
    )

    # Remaining var(--navy) uses are child C's recolour, not this child's work.
    # Printed, never hidden: the release branch is knowingly imperfect here.
    if references:
        unique = sorted(set(references))
        print(
            f"NOTE  {len(references)} legacy reference(s) across {len(unique)} name(s)"
            " remain for the recolour child to re-point:"
        )
        for name in unique:
            print(f"        {name}")


def check_pdf(report: Report) -> None:
    if not GUIDE_PDF.exists():
        report.fail(f"{GUIDE_PDF.name} is missing; run python3 tools/build_guide.py")
        return

    actual = hashlib.sha256(GUIDE_PDF.read_bytes()).hexdigest()
    report.check(
        actual == EXPECTED_PDF_SHA256,
        f"guide PDF is byte-identical to production ({actual[:8]}...)",
        f"guide PDF hash {actual} != production {EXPECTED_PDF_SHA256}",
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--verify-pdf",
        action="store_true",
        help="also compare the committed guide PDF against the production hash"
        " (needs a rebuilt PDF; the hash alone does not prove the wiring)",
    )
    args = parser.parse_args()

    report = Report()

    try:
        tokens = load_tokens()
    except (OSError, json.JSONDecodeError) as error:
        report.fail(f"cannot read {TOKENS_PATH.relative_to(REPO_ROOT)}: {error}")
        tokens = None

    if tokens is not None:
        check_token_sections(report, tokens)

        source = GENERATOR_PATH.read_text()
        check_generator_has_no_hex(report, source)
        check_generator_reads_tokens(report, source, tokens)

    check_no_legacy_tokens(report)

    if args.verify_pdf:
        check_pdf(report)

    print()
    if report.failures:
        print(f"{len(report.failures)} check(s) failed")
        return 1
    print("all checks passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
