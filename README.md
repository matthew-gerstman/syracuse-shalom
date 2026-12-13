# Shalom Syracuse

A static Eleventy guide for families exploring Syracuse. Install Node 20 or newer and Python 3.10 or newer, then run `npm ci`. Use `npm run dev` for local development. A clean release build uses `npm run clean && npm run check`. Open `_site/index.html` to review the result.

## Maintaining featured homes

1. Open `editor.html` on the built site. This unlisted page is accessible to anyone. Only use information cleared for publication.
2. Choose a property to edit or start a new one. Keep its ID stable so shared links keep working. Enter the most recent verification date, status, price, annual taxes, district, broker credit, source and notes. For a sold home, use its sale price. Paste one permanent, approved HTTPS photo URL per line. The first image is the cover. A floor plan is optional.
3. Save the draft. It stays in this browser. Download a JSON backup before switching devices. The import button replaces your local draft with a backup.
4. Copy the catalog and open the GitHub editor from the page. Compare the existing catalog with your draft, especially if another person has made changes. Replace the contents of `src/_content/homes.json` and review the diff. Publishing requires repository write access and a successful deployment. Commit through a branch and pull request if required by the repository.
5. Check each property page after deployment. Recheck prices, availability and photo rights when a listing changes. Remove a property when its publication rights end. An empty catalog is `[]` and leaves the external listing searches available.

There is no MLS sync or private data store. Live searches open Realtor.com and Leah’s public Homes.com page. Tour requests open a visitor’s email application, with a copy fallback. The visitor sends the message. There is no server inbox or appointment reservation.

## Updating the guides

- Edit the navigation and professional contact details in `src/_data/site.json`. Confirm these details, advertising requirements and listing permissions with HUNT before launch.
- Page introductions live in `src/_content/sections.json`. Articles, area profiles and map destinations live in `src/_content/guides.js`, `areas.js` and `stops.json`. Map coordinates are approximate. Check any school assignment directly with the district.
- The shared layout is `src/page.njk`. The templates in `src/_includes/sections` include the dated sale prices, school rankings and construction milestones. Recheck these periodically, along with the aquarium opening, public programs and links.
- Each photo key in `src/_data/photos.json` records its description, source, creator and optional CC BY-SA version. Supply at least two matching WebP widths in `src/public/photos` using the existing naming convention. The credits page is generated from those records. Keep license and source links intact.
- Run `python3 tools/refresh_events.py` to update public Jewish Federation events for the current and following month. The workflow also runs this before builds and on Mondays. Failed downloads leave the bundled calendar available. Past dates disappear in New York time. TLDR Syracuse links to its weekly roundup. No third-party newsletter copy is republished.
- The interactive cost comparison and itinerary run locally. Copying a link includes the entries in its URL fragment. Anyone receiving the link can read them.

## Checks and deployment

`npm run check` verifies palette, generated metadata, sitemap coverage, internal links, assets and the original nine URL text snapshots. To accept reviewed wording changes after building, run `python3 tools/check_rendered_text.py --refresh-baseline --from _site` and inspect the changes. Calendar entries and property cards are excluded from the snapshots.

`npm run check:browser` runs Playwright against the built files with local Google Chrome. Set `CHROME_PATH` to use another Chromium executable. The tests block outbound HTTP requests and do not send email.

The Pages workflow uploads `_site` and deploys from main. GitHub Pages must use GitHub Actions as its source for that artifact to be served. The repository root and design studies are outside the deployed build. The earlier PDF is preserved at its old URL as a separate print artifact.
