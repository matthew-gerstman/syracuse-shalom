#!/usr/bin/env python3
"""Build the standalone Jewish Syracuse family relocation guide.

The guide is 12 US Letter pages. Every page is its own <section>, so content
that overflows its page shows up as an extra page; the script fails unless the
output is exactly 12 pages.

Figures come from the project research docs (December 2026 refresh). Keep them
in step with the site HTML when either one changes.

Usage:
    pip install weasyprint pypdf
    python3 tools/build_guide.py            # writes ./jewish-family-guide-to-syracuse.pdf

Fonts (Playfair Display, Inter) load from Google Fonts at build time, so the
build needs network access.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader
from weasyprint import HTML

REPO_ROOT = Path(__file__).resolve().parent.parent
OUTPUT = REPO_ROOT / "jewish-family-guide-to-syracuse.pdf"
TOKENS_PATH = REPO_ROOT / "tools" / "tokens.json"
EXPECTED_PAGES = 12

# The palette and the shared figures come from tools/tokens.json, the single
# source both this generator and the site read. Nothing below restates a colour
# or a headline figure: if one changes, it changes there and nowhere else.
TOKENS = json.loads(TOKENS_PATH.read_text())
GUIDE = TOKENS["guide"]
FIGURES = TOKENS["figures"]

# Guillemets, not braces: the page templates already contain literal "{BRAND}"
# and "{DOMAIN}" inside f-strings, and CSS braces throughout the stylesheet, so
# neither is available as a delimiter without escaping every one of them.
FIGURE_PLACEHOLDER = re.compile(r"\u00ab([a-z0-9_]+)\u00bb")


def render_figures(text: str) -> str:
    """Replace the guillemet-delimited figure keys with values from tokens.json.

    Unknown keys raise rather than leaking a placeholder into the PDF.
    """

    def lookup(match: re.Match[str]) -> str:
        key = match.group(1)
        if key not in FIGURES:
            raise KeyError(f"unknown figure {key!r}: add it to figures in {TOKENS_PATH.name}")
        return FIGURES[key]

    return FIGURE_PLACEHOLDER.sub(lookup, text)

SITE = json.loads((REPO_ROOT / "src/_data/site.json").read_text())
BRAND = SITE["name"]
DOMAIN = SITE["origin"].removeprefix("https://")
RUNNING_HEAD = f"{BRAND.upper()}  |  THE JEWISH FAMILY'S GUIDE TO RELOCATING TO SYRACUSE"
FOOTER = f"{DOMAIN}  |  December 2026 edition  |  © 2026 {BRAND}"

GSTATIC = "https://fonts.gstatic.com/s"
FONT_FACES = [
    ("Playfair Display", 400, f"{GSTATIC}/playfairdisplay/v40/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKdFvUDQ.ttf"),
    ("Playfair Display", 600, f"{GSTATIC}/playfairdisplay/v40/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKebukDQ.ttf"),
    ("Playfair Display", 700, f"{GSTATIC}/playfairdisplay/v40/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKeiukDQ.ttf"),
    ("Inter", 400, f"{GSTATIC}/inter/v21/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf"),
    ("Inter", 500, f"{GSTATIC}/inter/v21/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fMZg.ttf"),
    ("Inter", 600, f"{GSTATIC}/inter/v21/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYMZg.ttf"),
    ("Inter", 700, f"{GSTATIC}/inter/v21/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf"),
]


def font_css() -> str:
    return "\n".join(
        f"@font-face {{ font-family: '{family}'; font-weight: {weight}; src: url('{url}'); }}"
        for family, weight, url in FONT_FACES
    )


# Palette mirrors css/ custom properties on the site.
CSS = """
@page {
  size: Letter;
  margin: 0.8in 0.65in 0.7in 0.65in;
  @top-left {
    content: "%(head)s";
    font: 600 7pt 'Inter'; letter-spacing: 0.08em; color: %(gold_dark)s;
    border-bottom: 0.75pt solid %(gold_light)s; padding-bottom: 5pt; width: 100%%;
    vertical-align: bottom;
  }
  @bottom-center {
    content: "%(foot)s";
    font: 400 7pt 'Inter'; color: %(muted)s;
  }
  @bottom-right { content: counter(page); font: 600 7pt 'Inter'; color: %(navy)s; }
}
@page cover { margin: 0; @top-left { content: none; } @bottom-center { content: none; } @bottom-right { content: none; } }

* { box-sizing: border-box; }
html { font-family: 'Inter'; font-size: 9.4pt; line-height: 1.45; color: %(ink)s; }
body { margin: 0; }
section { break-before: page; }
section:first-child { break-before: auto; }
h1, h2, h3 { font-family: 'Playfair Display'; color: %(navy)s; margin: 0; line-height: 1.15; }
h2 { font-size: 22pt; font-weight: 700; }
h3 { font-size: 12.5pt; font-weight: 700; margin: 14pt 0 5pt; }
.kicker { font: 600 8pt 'Inter'; letter-spacing: 0.14em; text-transform: uppercase; color: %(gold_dark)s; margin: 0 0 4pt; }
.sub { font-family: 'Playfair Display'; font-style: normal; font-size: 12pt; color: %(body)s; margin: 3pt 0 12pt; }
p { margin: 0 0 7pt; }
.lede { font-size: 10.2pt; color: %(lede)s; }
.muted { color: %(muted)s; }
.source { font-size: 7.4pt; color: %(muted)s; margin-top: 4pt; }
strong { color: %(navy_dark)s; }

table { width: 100%%; border-collapse: collapse; margin: 6pt 0 4pt; font-size: 8.8pt; }
th { background: %(navy)s; color: %(white)s; font-weight: 600; text-align: left; padding: 5pt 7pt; font-size: 8pt; letter-spacing: 0.03em; }
td { padding: 4.5pt 7pt; border-bottom: 0.5pt solid %(rule)s; vertical-align: top; }
tr:nth-child(even) td { background: %(cream)s; }
tr.hl td { background: %(highlight)s; font-weight: 600; color: %(navy_dark)s; }
td.num { white-space: nowrap; font-weight: 600; }

.callout { background: %(cream)s; border-left: 3pt solid %(gold)s; padding: 8pt 11pt; margin: 10pt 0; }
.callout p:last-child { margin-bottom: 0; }
.navybox { background: %(navy)s; color: %(white)s; padding: 10pt 13pt; margin: 10pt 0; }
.navybox a, .navybox strong { color: %(gold_light)s; }
.navybox p:last-child { margin-bottom: 0; }

.reason { border-top: 1pt solid %(gold_light)s; padding: 9pt 0 4pt; }
.reason .n { font: 700 8pt 'Inter'; letter-spacing: 0.14em; color: %(gold_dark)s; }
.reason h3 { margin: 2pt 0 4pt; }

.grid2 { display: flex; gap: 12pt; }
.grid2 > div { flex: 1; }
.card { border: 0.75pt solid %(rule)s; background: %(white)s; padding: 9pt 11pt; margin-bottom: 9pt; }
.card h3 { margin-top: 0; }
.tag { font: 600 7.3pt 'Inter'; letter-spacing: 0.08em; text-transform: uppercase; color: %(gold_dark)s; margin-bottom: 4pt; }
.price { font: 700 15pt 'Playfair Display'; color: %(navy)s; }
.meta { font-size: 8.2pt; color: %(body)s; margin: 2pt 0 5pt; }

.kv { display: flex; flex-wrap: wrap; margin: 4pt 0 6pt; }
.kv div { width: 50%%; font-size: 8.6pt; padding: 2pt 0; border-bottom: 0.5pt dotted %(rule)s; }
.kv b { color: %(navy)s; }

.steps .step { display: flex; gap: 10pt; margin-bottom: 8pt; }
.steps .badge { flex: 0 0 46pt; background: %(navy)s; color: %(gold_light)s; font: 700 7.5pt 'Inter'; letter-spacing: 0.1em; text-align: center; padding: 6pt 0; height: 22pt; }
.steps h3 { margin: 0 0 2pt; font-size: 11pt; }
.steps p { margin: 0; }

ol.q { margin: 4pt 0 0; padding-left: 16pt; }
ol.q li { margin-bottom: 4.5pt; padding-left: 2pt; }

/* Cover */
.cover { page: cover; height: 11in; background: %(navy_dark)s; color: %(white)s; padding: 0.9in 0.8in 0.6in; position: relative; }
.cover .eyebrow { font: 600 9pt 'Inter'; letter-spacing: 0.22em; color: %(gold_light)s; }
.cover h1 { color: %(white)s; font-size: 52pt; font-weight: 700; margin: 10pt 0 0; letter-spacing: 0.02em; }
.cover .spaced { font: 600 12pt 'Inter'; letter-spacing: 0.32em; color: %(gold)s; margin-top: 6pt; }
.cover .rule { width: 70pt; height: 2pt; background: %(gold)s; margin: 26pt 0 18pt; }
.cover .quote { font: 400 19pt/1.35 'Playfair Display'; color: %(cream)s; }
.cover .stats { display: flex; flex-wrap: wrap; margin-top: 42pt; border-top: 0.75pt solid %(navy_light)s; }
.cover .stat { width: 50%%; padding: 16pt 14pt 14pt 0; border-bottom: 0.75pt solid %(navy_light)s; }
.cover .big { font: 700 34pt 'Playfair Display'; color: %(gold_light)s; line-height: 1; }
.cover .label { font: 600 9.5pt 'Inter'; color: %(white)s; margin-top: 5pt; }
.cover .small { font-size: 8.4pt; color: %(on_navy)s; margin-top: 2pt; }
.cover .foot { position: absolute; left: 0.8in; right: 0.8in; bottom: 0.55in; font-size: 8.5pt; color: %(on_navy)s; border-top: 0.75pt solid %(navy_light)s; padding-top: 9pt; }
.cover .foot b { color: %(white)s; }

/* Back cover */
.back { text-align: center; padding-top: 30pt; }
.back .brand { font: 700 30pt 'Playfair Display'; color: %(navy)s; letter-spacing: 0.06em; }
.back .gold { width: 60pt; height: 2pt; background: %(gold)s; margin: 14pt auto; }
.back h2 { font-size: 20pt; }
.contact { display: flex; justify-content: center; gap: 14pt; margin: 22pt 0; }
.contact > div { width: 215pt; border: 0.75pt solid %(rule)s; padding: 10pt; background: %(cream)s; }
.contact .lbl { font: 600 7.3pt 'Inter'; letter-spacing: 0.14em; color: %(gold_dark)s; }
.contact .val, .contact a { font-size: 9pt; font-weight: 600; color: %(navy)s; margin-top: 3pt; }
.agent { margin: 18pt auto 0; max-width: 360pt; }
.agent .name { font: 700 15pt 'Playfair Display'; color: %(navy)s; }
.closing-quote { font: 400 14pt 'Playfair Display'; color: %(navy)s; margin-top: 26pt; }
""" % {"head": RUNNING_HEAD, "foot": FOOTER, **GUIDE}


PAGES: list[str] = []

# 1. Cover --------------------------------------------------------------------
PAGES.append(f"""
<section class="cover">
  <div class="eyebrow">A FAMILY’S GUIDE TO MOVING TO CENTRAL NEW YORK</div>
  <h1>{BRAND}</h1>
  <div class="spaced">DECEMBER 2026</div>
  <div class="rule"></div>
  <div class="quote">The kind of place you can raise a family</div>
  <div class="stats">
    <div class="stat"><div class="big">$«city_median_home_short»</div><div class="label">Median city sale price</div>
      <div class="small">vs. $730K NYC metro (Redfin &amp; Zillow, Oct 2026)</div></div>
    <div class="stat"><div class="big">«jewish_community_founded»</div><div class="label">Temple Concord founded</div>
      <div class="small">Before Syracuse became a city</div></div>
    <div class="stat"><div class="big">A+</div><div class="label">FM School District, Niche 2027</div>
      <div class="small">#28 of 597 in NY State, #1 in the Syracuse area</div></div>
    <div class="stat"><div class="big">$«micron_investment»</div><div class="label">Planned Micron investment, Clay, NY</div>
      <div class="small">Groundbreaking Jan 2026, first concrete July 2026</div></div>
  </div>
  <div class="foot">Prepared by <b>{BRAND}</b>  |  {DOMAIN}</div>
</section>
""")

# 2. The case in numbers ------------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">The Case in Numbers</div>
  <h2>Why now is the time to make the move</h2>
  <p class="sub">The same money, a very different life.</p>
  <p class="lede">New York State lost a net 137,000 residents to domestic migration in the twelve months ending
  July 1, 2025. The median asking rent across New York City hit $4,100/month in October 2026 (StreetEasy).
  Meanwhile, Micron Technology broke ground on a $100 billion semiconductor campus in Clay, north of
  Syracuse on January 16, 2026, and poured its first concrete on July 9, 2026. Harvard Center for the
  Environment reporting named the Great Lakes region among America's climate havens.</p>

  <h3>What a typical home costs</h3>
  <table>
    <tr><th>City / Metro</th><th>Typical Home Value</th><th>vs. Syracuse</th><th>Source</th></tr>
    <tr class="hl"><td>Syracuse, NY</td><td class="num">$«city_median_home»</td><td>--</td><td>Redfin, Oct 2026</td></tr>
    <tr><td>Chicago metro</td><td class="num">$338,938</td><td>1.6x more</td><td>Zillow, Oct 2025</td></tr>
    <tr><td>Washington DC metro</td><td class="num">$575,078</td><td>2.7x more</td><td>Zillow, Oct 2025</td></tr>
    <tr><td>Boston metro</td><td class="num">$724,414</td><td>3.4x more</td><td>Zillow, Oct 2026</td></tr>
    <tr><td>NYC metro</td><td class="num">$«nyc_metro_median_home»</td><td>3.4x more</td><td>Zillow, Oct 2026</td></tr>
    <tr><td>Los Angeles metro</td><td class="num">$948,751</td><td>4.4x more</td><td>Zillow, Oct 2026</td></tr>
    <tr><td>Manhattan</td><td class="num">$2,730,991</td><td>12.7x more</td><td>PayScale</td></tr>
  </table>
  <p class="source">Syracuse figure is the city median sale price, three months ending Oct 2026. Metro figures are
  Zillow Home Value Index; Chicago and DC were last verified Oct 2025.</p>

  <div class="callout">
    <p><strong>Buying costs less than renting.</strong> In Construction Coverage's 2026 edition, the typical Syracuse
    mortgage payment runs about 10% <em>less</em> than typical rent. In New York it runs 34% more; in Boston 33% more;
    in Washington DC 44% more. At December 2026 rates (7.21%, Freddie Mac), the Syracuse edge is roughly $167/month on
    principal and interest: narrower, but still on the right side of the ledger.</p>
  </div>

  <div class="navybox">
    <p><strong>$150,000 in Syracuse</strong> buys what about <strong>$258,000</strong> buys in New York City.
    NYC's cost of living runs 79% above the national average; Syracuse's runs 4% above it (C2ER via RentCafe, Mar 2026).</p>
  </div>
</section>
""")

# 3. Five reasons -------------------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Five Reasons. One Decision.</div>
  <h2>The case for Syracuse is specific</h2>
  <p class="sub">A house, a community, a school, a future.</p>

  <div class="reason"><div class="n">01</div><h3>Cost of Living</h3>
    <p>$«city_median_home_short» median home ($«city_median_home», Redfin, Oct 2026). Buying costs about 10% less per month than renting, versus 34%
    more in NYC. A $150K salary buys about $258K of NYC purchasing power. Top-district suburbs: medians of $«fm_district_median» (FM)
    and $«jd_district_median» (JD) in October 2026, enough for a family home with a yard in two of the top-ranked districts in the region.</p></div>

  <div class="reason"><div class="n">02</div><h3>Climate Haven</h3>
    <p>Trulia named Syracuse the #1 safest US city from the five major natural disasters (2013). The Great Lakes hold
    about 20% of the world's surface freshwater. FEMA rates New York's wildfire risk LOW and California's VERY HIGH.
    Miami homeowner's insurance averages $«miami_home_insurance»/year (MoneyGeek, Dec 2026).</p></div>

  <div class="reason"><div class="n">03</div><h3>Micron &amp; Economy</h3>
    <p>$«micron_investment» campus: groundbreaking January 2026, first concrete July 9, 2026. 9,000 direct jobs at a $100K+ average
    salary once the fabs are running; about 600 construction workers are on site today. Syracuse home prices up
    «city_home_price_yoy»% year over year (Redfin, Oct 2026). Micron targets late 2030 for its first fab and late 2033 for its second.</p></div>

  <div class="reason"><div class="n">04</div><h3>Jewish Community</h3>
    <p>Temple Concord, founded «jewish_community_founded», is older than the city. Six congregations. Daily minyan. The JCC, Hebrew Day
    School, and Federation share one DeWitt campus. Chabad, a mikvah, and Moishe Pod. An estimated 8,000 to 12,000
    Jewish residents.</p></div>

  <div class="reason"><div class="n">05</div><h3>Schools</h3>
    <p>Syracuse Hebrew Day School teaches children in English and Hebrew from kindergarten through sixth grade.
    For public schools, Niche’s 2027 Syracuse-area rankings place Fayetteville-Manlius first and Jamesville-DeWitt third.
    Students in both districts can earn Syracuse University credits during high school.</p></div>
</section>
""")

# 4. Jewish community ---------------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Jewish Community in Syracuse, NY</div>
  <h2>A community 187 years in the making</h2>
  <p class="sub">You would be joining it, not building it.</p>
  <p class="lede">Temple Concord was founded September 1, «jewish_community_founded», nine months before Syracuse was officially chartered.
  It is the 9th-oldest active Jewish congregation in the United States. The Jewish Federation has been organized since
  1918. The JCC, Hebrew Day School, and Federation headquarters share a campus in DeWitt. All six congregations
  remain active as of December 2026.</p>

  <h3>Synagogue Directory</h3>
  <table>
    <tr><th>Congregation</th><th>Denomination</th><th>Key Feature</th></tr>
    <tr><td><b>Temple Concord</b></td><td>Reform</td><td>Founded «jewish_community_founded», 9th oldest in the US. Now in DeWitt.</td></tr>
    <tr><td><b>Beth Sholom-Chevra Shas</b></td><td>Conservative / Egalitarian</td><td>Inclusive. Joint Community Hebrew School with TAY.</td></tr>
    <tr><td><b>Temple Adath Yeshurun</b></td><td>Conservative</td><td>Daily morning services with hybrid access. Kabbalat Shabbat and Shabbat morning.</td></tr>
    <tr><td><b>Sha'arei Torah</b></td><td>Modern Orthodox</td><td>Daily minyan. Rabbi Evan Shore. NCSY youth.</td></tr>
    <tr><td><b>Chabad-Lubavitch of CNY</b></td><td>Chabad</td><td>Open-door Shabbat. 113 Berkeley Drive.</td></tr>
    <tr><td><b>Chabad at SU</b></td><td>Chabad (campus)</td><td>Weekly Shabbat, challah baking, Parsha &amp; Pizza.</td></tr>
  </table>

  <h3>Core Institutions</h3>
  <div class="grid2">
    <div>
      <div class="card"><div class="tag">Sam Pomeranz JCC</div>
        <p>5655 Thompson Rd, DeWitt. Full gym, two heated outdoor pools, early childhood program (6 weeks to pre-K,
        165-child capacity), 50+ weekly fitness classes, after-school program. Open to all.</p></div>
      <div class="card"><div class="tag">Syracuse Hebrew Day School</div>
        <p>Grades K–6 in the JCC building. School runs from 8 a.m. to 3 p.m. For a tour, contact info@shds.org.</p></div>
    </div>
    <div>
      <div class="card"><div class="tag">Jewish Federation of CNY</div>
        <p>Operating since 1918. Publishes the Jewish Observer monthly. Hebrew Interest-Free Loans up to $4,000.
        Annual campaign raised $1.8M in FY2024.</p></div>
      <div class="card"><div class="tag">Mikvah &amp; Orthodox Resources</div>
        <p>A mikvah is available in the community; confirm hours with Sha'arei Torah. See osyr.org for
        Orthodox-specific resources and the local kosher directory.</p></div>
    </div>
  </div>
</section>
""")

# 5. Kosher, SU, young adults -------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Daily Jewish Life</div>
  <h2>Kosher food, campus life, and young adults</h2>
  <p class="sub">The honest picture, including the gaps.</p>

  <h3>Kosher Dining: The Honest Picture</h3>
  <p>Syracuse has one long-established public kosher restaurant: the <b>Gerber Bistro at Menorah Park</b>
  (breakfast and lunch, open to all, under the Vaad Ha'ir of Syracuse). It is still listed in the community kosher
  directory; call ahead to confirm current hours. The K-Spot (Chalav Yisroel), Harrison Bakery, and BJ's Club Bakery
  also carry Vaad Ha'ir certification.</p>
  <p>For groceries, <b>Wegmans, Price Chopper, Price Rite, and Trader Joe's</b> carry wide kosher selections, and
  Empire Kosher and Glatt meats are available locally.</p>
  <div class="callout"><p>As Chabad's Rabbi Rapoport told Spectrum News in 2023: <em>"Eating out in Syracuse is very
  difficult."</em> We won't pretend otherwise. Families who mostly cook at home find it workable. Families who eat out
  often will feel the gap.</p></div>

  <h3>Syracuse University: #5 Nationally for Jewish Students</h3>
  <p>About 2,500 Jewish undergraduates, 16.2% of the student body (Hillel International, #5 in the nation).
  <b>Winnick Hillel</b>: weekly Shabbat services and free kosher dinners, Birthright, Jewish Learning Fellowships.
  <b>Chabad at SU</b>, led by Rabbi Mendy and Lakey Rapoport: weekly Shabbat, Thursday challah baking, Parsha &amp;
  Pizza Wednesdays. This pipeline sustains cultural programming and keeps young Jewish adults in the region
  year-round.</p>

  <h3>Moishe Pod Syracuse</h3>
  <p>Moishe House-affiliated social programming for Jews in their 20s and 30s, and an easy first step into community
  before you join a synagogue.</p>

  <div class="navybox"><p><strong>Community size, honestly:</strong> an estimated 8,000 to 12,000 Jewish residents in
  the metro area. This is not Brooklyn or Brookline. The size that sounds like a limitation is the point: your rabbi
  will know your name, and your kids will see the same faces at Hebrew school and the JCC.</p></div>
</section>
""")

# 6. Neighborhoods ------------------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Neighborhood Guide</div>
  <h2>Four places to explore</h2>
  <p class="sub">Compare housing across the Jamesville-DeWitt and Fayetteville-Manlius districts.</p>
  <div class="grid2">
    <div>
      <div class="card"><div class="tag">DeWitt  |  JD District</div><div class="price">$«jd_district_median»</div>
        <div class="meta">JD district median sale, Oct 2026  |  Niche A, #3 in the Syracuse area</div>
        <p>The Jewish community's home base. The Federation, JCC, and Hebrew Day School are all on Thompson Road in
        DeWitt, with Sha'arei Torah and Temple Adath Yeshurun nearby. Among the highest STAR exemptions in the county:
        Enhanced $«star_enhanced», Basic $«star_basic» (NY State, Apr 2026).</p></div>
      <div class="card"><div class="tag">Jamesville  |  JD District</div><div class="price">$365,000</div>
        <div class="meta">Median sold, Realtor.com, Apr 2026  |  Niche A</div>
        <p>The more rural end of the JD district: quiet streets, more land, Jamesville Reservoir nearby. More space
        per dollar than DeWitt proper.</p></div>
    </div>
    <div>
      <div class="card"><div class="tag">Fayetteville  |  FM District</div><div class="price">$«fm_district_median»</div>
        <div class="meta">FM district median sale, Oct 2026  |  Niche A+, #28 in NY State</div>
        <p>A classic Upstate NY village: tree-lined streets and a walkable main street. At $400K to $550K, expect
        3-4 bedrooms, a garage, and a real yard. Fayetteville home values were up 10% year over year as of April 2026
        (Zillow).</p></div>
      <div class="card"><div class="tag">Manlius  |  FM District</div><div class="price">$441,400</div>
        <div class="meta">Average sale, year to date through Nov 10, 2026</div>
        <p>The higher end of the FM district, with more new construction and larger lots around a historic village
        green. At $500K+: 4-5 bedrooms, 2,500+ sq ft. STAR exemption: Enhanced $«star_enhanced», Basic $30,000.</p></div>
    </div>
  </div>
  <div class="callout"><p><strong>The two districts now price alike.</strong> In October 2026 the JD median ($«jd_district_median»)
  edged past FM ($«fm_district_median»). Compare specific houses, school assignments, taxes and your daily commute. City of
  Syracuse’s citywide median was $«city_median_home» that month.</p></div>
  <p class="source">District medians: This is CNY / Central New York Information Service, Nov 2026. Verify school boundaries by address.</p>
</section>
""")

# 7. Schools ------------------------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Schools</div>
  <h2>Syracuse Hebrew Day School</h2>
  <p class="sub">Kindergarten through sixth grade at the JCC in DeWitt</p>
  <p>Children study Hebrew alongside English, math, science and social studies. Before Purim, students write cards for the seniors
  who receive their gift baskets at Menorah Park. At dismissal, children enrolled in the JCC’s after-school program walk down the hall
  to join friends from local public schools.</p>
  <div class="callout"><p><strong>2026–27 tuition</strong> is $14,750 for one child and $13,750 for each sibling. The school includes
  supplies and trips and offers need-based aid. <a href="https://www.shds.org/admissions/tuition-and-financial-assistance">Tuition and aid</a>
  · <a href="https://www.shds.org/admissions/admissions-process">Arrange a visit</a></p></div>
  <h3>After sixth grade</h3>
  <p>Both districts below start middle school in fifth grade. For a seventh grader arriving from the day school, bring a report card
  to the counselor and discuss math, language placement and music before choosing courses.</p>
  <div class="grid2">
    <div class="card"><div class="tag">Niche A+  |  #28 of 597 in NY  |  #1 in Syracuse area</div>
      <h3>Fayetteville-Manlius (FM)</h3>
      <div class="meta">District median sale $«fm_district_median» (Oct 2026)</div>
      <div class="kv">
        <div><b>Niche grade:</b> A+ (2027)</div><div><b>NY rank:</b> #28 of 597</div>
        <div><b>HS math proficiency:</b> 98%</div><div><b>Student-teacher:</b> 13:1</div>
        <div><b>Graduation rate:</b> 95-98%</div><div><b>Varsity sports:</b> 36</div>
        <div><b>SAT average:</b> 1,320</div><div><b>Nat'l XC titles:</b> 11</div>
      </div>
      <p>#216 of 10,449 districts nationally. AP plus Syracuse University college credit (SUPA), Mock Trial state
      champions (2016), and a Model UN conference drawing 1,000+ delegates a year.</p></div>
    <div class="card"><div class="tag">Niche A  |  #63 of 595 in NY  |  #3 in Syracuse area</div>
      <h3>Jamesville-DeWitt (JD)</h3>
      <div class="meta">District median sale $«jd_district_median» (Oct 2026)</div>
      <div class="kv">
        <div><b>Niche grade:</b> A (2027)</div><div><b>NY rank:</b> #63 of 595</div>
        <div><b>HS math proficiency:</b> 90%</div><div><b>HS student-teacher:</b> 12:1</div>
        <div><b>Graduation rate:</b> 93-96%</div><div><b>Varsity sports:</b> 27</div>
        <div><b>SAT average:</b> 1,320</div><div><b>Career pathways:</b> 12</div>
      </div>
      <p>12 career pathways. AP, SUPA, and Project Lead the Way (RIT college credit). Academic Decathlon, Science
      Olympiad, DECA, Mock Trial. Varsity girls flag football added in 2026.</p></div>
  </div>
  <p class="source">Niche 2027 rankings (retrieved Dec 2026). Graduation rates vary by measure: FM 98% (Niche) / ~95%
  (PublicSchoolReview); JD 93% (NYSED 2024-25) / 96% (Niche). The US national SAT average is roughly 1,010 to 1,060.
  Both high schools hold a 9/10 GreatSchools rating.</p>
</section>
""")

# 8. School comparison --------------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Public schools</div>
  <h2>Comparing school costs</h2>
  <p class="sub">Annual tuition and admissions in Central New York and New York City.</p>
  <table>
    <tr><th>Metric</th><th>FM District</th><th>JD District</th><th>NYC Private Avg</th><th>NYC Specialized HS</th></tr>
    <tr><td>Annual cost</td><td>$0</td><td>$0</td><td>$«nyc_private_tuition»/yr avg</td><td>$0, 17.7% admit</td></tr>
    <tr><td>Access method</td><td>District residency</td><td>District residency</td><td>Tuition + apply</td><td>Pass the SHSAT</td></tr>
    <tr><td>Niche grade</td><td>A+ (2027)</td><td>A (2027)</td><td>N/A</td><td>Varies</td></tr>
    <tr><td>NY State rank</td><td>#28 of 597</td><td>#63 of 595</td><td>N/A</td><td>N/A</td></tr>
    <tr><td>Graduation rate</td><td>95-98%</td><td>93-96%</td><td>N/A</td><td>~98% (selective)</td></tr>
    <tr><td>SAT average</td><td>1,320</td><td>1,320</td><td>Varies widely</td><td>1,400-1,550+</td></tr>
    <tr><td>Student-teacher ratio</td><td>13:1</td><td>13:1 district, 12:1 HS</td><td>6:1</td><td>15-20:1</td></tr>
    <tr><td>Median home</td><td>$«fm_district_median»</td><td>$«jd_district_median»</td><td>Rent or $1M+</td><td>Rent or $1M+</td></tr>
  </table>

  <h3>Two children in private school in New York City</h3>
  <div class="grid2">
    <div class="card"><div class="tag">Mid-range NYC private</div><div class="price">$85,456/yr</div>
      <p>Two children at the $«nyc_private_tuition» average. Over 13 years of K-12: <b>$1.1 million</b>, before fees and
      activities.</p></div>
    <div class="card"><div class="tag">Elite NYC private</div><div class="price">$140,000/yr</div>
      <p>Two children at about $70,000 each. High school alone, four years for two kids: <b>$560,000</b>.</p></div>
  </div>
  <div class="navybox"><p><strong>In Fayetteville-Manlius or Jamesville-DeWitt, tuition is $0.</strong> Families who rent or own can register with their district. Confirm the school assignment with the registrar.
  <a href="https://www.fmschools.org/about-us/student-registration-change-of-address/">F-M registration</a> · <a href="https://www.jamesvilledewitt.org/about-us/student-registration/">J-D registration</a></p></div>
  <p class="source">Sources: Niche 2027, NYSED 2024-25, GreatSchools, Private School Review 2025, PLACE NYC (SHSAT
  2022-23 offers), This is CNY (Oct 2026 medians).</p>
</section>
""")

# 9. Climate ------------------------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Climate Haven + Insurance Savings</div>
  <h2>The risks that aren't here</h2>
  <p class="sub">The insurance market has already priced in the difference.</p>
  <p>In 2013, Trulia named Syracuse the safest American city from the five major natural disasters. Since then,
  Harvard Center for the Environment reporting, CBS News, and a 2026 University of Rochester and RIT symposium have
  all pointed to the Great Lakes region as a climate haven.</p>
  <table>
    <tr><th>Location</th><th>Avg Annual Homeowner Insurance</th><th>Coverage Basis</th><th>Source</th></tr>
    <tr><td>Miami, FL</td><td class="num">$«miami_home_insurance»</td><td>$250K dwelling</td><td>MoneyGeek, Dec 2026</td></tr>
    <tr><td>Florida (statewide)</td><td class="num">$10,384</td><td>$250K dwelling</td><td>MoneyGeek, Dec 2026</td></tr>
    <tr><td>New Orleans, LA</td><td class="num">$8,196</td><td>$300K dwelling</td><td>Insurify, Dec 2026</td></tr>
    <tr><td>US national average</td><td class="num">$3,467</td><td>$250K dwelling</td><td>MoneyGeek, Dec 2026</td></tr>
    <tr><td>New York City</td><td class="num">~$1,992</td><td>Insurify average</td><td>Insurify, 2025</td></tr>
    <tr class="hl"><td>Syracuse suburbs (off flood plain)</td><td>Comparable to or below NYC</td><td colspan="2">Depends mostly on age of home and creek proximity</td></tr>
  </table>
  <p class="source">Get a quote for any specific property; premiums vary with structure, coverage, and location.</p>
  <div class="grid2">
    <div>
      <div class="card"><div class="tag">Wildfire  |  CNY: LOW</div>
        <p>FEMA National Risk Index: NY LOW, CA VERY HIGH. In 2024, New York had 125 fires burning 6,496 acres;
        California had 8,316 fires burning 1,081,144 acres (NIFC).</p></div>
      <div class="card"><div class="tag">Flooding  |  CNY: LOCALIZED</div>
        <p>About 10.9% of Syracuse properties face flood risk over the next 30 years, concentrated along Onondaga and
        Ley Creek corridors (First Street, Dec 2026). Miami is weighing managed retreat from sea level rise.</p></div>
    </div>
    <div>
      <div class="card"><div class="tag">Hurricanes  |  CNY: VERY LOW</div>
        <p>About 300 miles from the Atlantic, so storms usually arrive weakened. Six of the ten US counties with the
        highest tropical cyclone risk are in Florida.</p></div>
      <div class="card"><div class="tag">Tornadoes  |  CNY: VERY LOW</div>
        <p>Oklahoma averages 68 tornadoes a year; Kansas, 96. Central New York's risk is far lower: wrong terrain,
        latitude, and distance from Gulf moisture.</p></div>
    </div>
  </div>
  <div class="callout"><p><strong>On the snow:</strong> Syracuse averages «annual_snowfall_inches» inches a season (NOAA 1991-2020
  normal), and 2025-26 brought 143.1 inches. It's real. It is also part of why water is plentiful and the county
  isn't debating retreat from rising seas. Song Mountain offers downhill skiing.</p></div>
</section>
""")

# 10. Micron ------------------------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Micron &amp; Economic Transformation</div>
  <h2>Construction is underway</h2>
  <p class="sub">Groundbreaking January 16, 2026. First concrete July 9, 2026.</p>
  <p class="lede">The largest private investment in New York State history is being built in Clay, north of
  Syracuse. Environmental permits were issued in December 2025. Federal backing: a $6.44B CHIPS Act award, reaffirmed
  in June 2025 and increased by $275M in 2026. Micron has since raised its planned US investment to more than
  $250 billion through 2035.</p>

  <h3>Where the site stands (December 2026)</h3>
  <p>About 600 workers are on site (80% New York residents), more than 3 million tons of fill have been delivered, and
  roughly 1,800 foundation piers are being drilled. Micron is targeting about 3,000 site workers by spring 2027;
  the often-cited 4,500 is a projected construction peak, not today's count. Building walls are expected to rise in
  early 2027.</p>

  <table>
    <tr><th>Milestone</th><th>Timing</th></tr>
    <tr><td>Groundbreaking</td><td>January 16, 2026 (done)</td></tr>
    <tr><td>First concrete poured</td><td>July 9, 2026, ahead of schedule (done)</td></tr>
    <tr class="hl"><td>Fab 1 production</td><td>Late 2030</td></tr>
    <tr><td>Fab 2 production</td><td>Late 2033</td></tr>
    <tr><td>Fabs 3 and 4</td><td>2035 and 2041 (current planning)</td></tr>
  </table>

  <h3>The housing signal</h3>
  <p>Syracuse’s median sale price was $«city_median_home», up «city_home_price_yoy»% year over year (Redfin, three months ending Oct 2026), and Micron targets late 2030 for its first fab.</p>
  <table>
    <tr><th>City (Semiconductor Anchor)</th><th>Median Home Price</th><th>Status</th></tr>
    <tr class="hl"><td>Syracuse, NY (Micron)</td><td class="num">$«city_median_home»</td><td>Pre-ramp: first fab late 2030</td></tr>
    <tr><td>Phoenix, AZ (TSMC)</td><td class="num">$«fm_district_median»</td><td>Supplier ecosystem still expanding</td></tr>
    <tr><td>Chandler, AZ (Intel)</td><td class="num">$540,000</td><td>Fabs 52 and 62 producing and ramping</td></tr>
    <tr><td>Boise, ID (Micron HQ)</td><td class="num">$430,000</td><td>Mature market</td></tr>
  </table>
  <p class="source">Syracuse: Redfin, Oct 2026. Phoenix, Chandler, Boise: early-2026 sources, not re-verified Dec 2026.</p>
  <div class="navybox"><p><strong>9,000 direct jobs at a $100K+ average salary</strong> once the fabs are operating.
  The state's REMI study projects a 4.1x employment multiplier and 50,911 total New York jobs by 2055, 44,943 of them
  in Central New York.</p></div>
</section>
""")

# 11. First week + questions --------------------------------------------------
PAGES.append("""
<section>
  <div class="kicker">Your First Week in the Community</div>
  <h2>Where to meet people</h2>
  <p class="sub">Start with a program you’d like to try.</p>
  <div class="steps">
    <div class="step"><div class="badge">STEP 1</div><div><h3>Subscribe to the Jewish Observer</h3>
      <p>The Federation's monthly publication and the calendar for Jewish community events in Central New York.
      jewishfederationcny.org</p></div></div>
    <div class="step"><div class="badge">STEP 2</div><div><h3>Call the Jewish Federation of Central New York</h3>
      <p>Founded 1918. They know everyone. (315) 445-0161. They will connect you to the right congregation and
      programs for your family.</p></div></div>
    <div class="step"><div class="badge">STEP 3</div><div><h3>Attend a Shabbat service at any congregation</h3>
      <p>Call ahead to ask about guest arrangements, meal reservations and service times.</p></div></div>
    <div class="step"><div class="badge">STEP 4</div><div><h3>Join the JCC</h3>
      <p>5655 Thompson Road, DeWitt. Membership means a gym, kids' programs, and the people you will run into every
      week. jccsyr.org</p></div></div>
  </div>

  <h3>10 Questions to Ask Your Agent Before You Make an Offer</h3>
  <ol class="q">
    <li>Which specific streets in this neighborhood feed into the FM vs. JD district?</li>
    <li>Which parks, stores and public transit stops can I walk to from here?</li>
    <li>How have Micron and the current rate environment affected prices here over the last 18 months?</li>
    <li>Is this property in a FEMA Special Flood Hazard Area or near the Onondaga Creek / Ley Creek corridors?</li>
    <li>Does this property qualify for Basic STAR? What is the Enhanced STAR exemption for this town?</li>
    <li>What is the effective property tax rate, and what does it mean in dollars for this assessment?</li>
    <li>Has this house been listed before? What was the previous sale price and date?</li>
    <li>How competitive is this price point in this school zone right now? Days on market, typical offer count?</li>
    <li>What type of heating system does it have? Baseboard heat is common in older CNY homes and affects winter costs.</li>
    <li>Which direction does the driveway face? South-facing driveways clear faster after lake-effect storms.</li>
  </ol>
</section>
""")

# 12. Back cover --------------------------------------------------------------
if SITE["showAgent"]:
    visit_options = f"""
  <p class="lede">Find things to do at <a href="{SITE['origin']}/things-to-do.html">{DOMAIN}/things-to-do.html</a> and contact Leah to arrange a tour or request showings.</p>
  <div class="agent">
    <div class="name">{SITE['agent']}</div>
    <p>{SITE['title']}<br>{SITE['broker']}<br>{SITE['office']}</p>
  </div>
  <div class="contact">
    <div><div class="lbl">EMAIL LEAH</div><div class="val"><a href="mailto:{SITE['email']}">{SITE['email']}</a></div></div>
    <div><div class="lbl">PLAN A VISIT</div><div class="val"><a href="{SITE['origin']}/things-to-do.html">{DOMAIN}/things-to-do.html</a></div></div>
  </div>
"""
else:
    visit_options = f"""
  <p class="lede">Find things to do at <a href="{SITE['origin']}/things-to-do.html">{DOMAIN}/things-to-do.html</a>.
  Check nonstop flights and choose a few stops for your weekend.</p>
  <div class="contact">
    <div><div class="lbl">NONSTOP FLIGHTS</div><div class="val"><a href="{SITE['origin']}/micron.html#flights">Explore destinations</a></div></div>
    <div><div class="lbl">HOMES</div><div class="val"><a href="{SITE['origin']}/index.html#cost">Housing costs</a></div></div>
  </div>
"""
PAGES.append(f"""
<section class="back">
  <div class="brand">{BRAND.upper()}</div>
  <div class="gold"></div>
  <h2>Come for a weekend</h2>
  <p class="sub">Walk the streets you’ve saved. See a house or two. Stay for dinner.</p>
  {visit_options}
  <p class="source">December 2026 edition. Housing figures reflect the dates and areas shown. Check listings,
  property taxes and school assignments for the address you’re considering. Equal housing opportunity.</p>
  <div class="closing-quote">The kind of place you can raise a family</div>
</section>
""")


def build_html() -> str:
    body = render_figures("\n".join(PAGES))
    return (
        "<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'>"
        f"<title>The Jewish Family's Guide to Relocating to Syracuse | {BRAND}</title>"
        f"<style>{font_css()}\n{CSS}</style></head><body>{body}</body></html>"
    )


def main() -> int:
    HTML(string=build_html(), base_url=str(REPO_ROOT)).write_pdf(
        OUTPUT,
        metadata={"title": f"The Jewish Family's Guide to Relocating to Syracuse | {BRAND}", "author": BRAND},
    )
    reader = PdfReader(OUTPUT)
    if not SITE["showAgent"]:
        for page in reader.pages:
            links = [str(ann.get_object().get("/A", "")) for ann in page.get("/Annots", [])]
            content = (page.extract_text() + " ".join(links)).lower()
            if any(value.lower() in content for value in (SITE["agent"].split()[0], SITE["email"], SITE["broker"], SITE["profile"], SITE["listings"])):
                raise ValueError("Agent details in the public PDF")
    pages = len(reader.pages)
    print(f"wrote {OUTPUT.relative_to(REPO_ROOT)} ({pages} pages)")
    if pages != EXPECTED_PAGES:
        print(f"error: expected {EXPECTED_PAGES} pages; a section is overflowing its page", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
