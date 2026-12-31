# Jewish Syracuse

A static Eleventy guide for families exploring Syracuse. Install Node 22 or newer and Python 3.10 or newer, then run `npm ci`. Use `npm run dev` for local development. A clean release build uses `npm run clean && npm run check`. Open `_site/index.html` to review the result.

## Maintaining featured homes

1. Edit `src/_content/homes.json` directly. Only use information cleared for publication.
2. Choose a property to edit or start a new one. Keep its ID stable so shared links keep working. Enter the most recent verification date, status, price, annual taxes, district, broker credit, source and notes. For a sold home, use its sale price. Enter one approved HTTPS photo URL or local reference such as `photo:listing-kitchen` per image entry. Local references use the image pipeline. External URLs stay with the original host and are lazy-loaded after the cover. The first image is the cover. A floor plan is optional.
3. Run `npm run check` and review the diff. Publishing requires repository write access and a successful deployment. Commit through a branch and pull request if required by the repository.
4. Check each property page after deployment. Recheck prices, availability and photo rights when a listing changes. Remove a property when its publication rights end. An empty catalog is `[]`.

There is no MLS sync or private data store. Live searches open Realtor.com.

## Updating the guides

- Set `familyEmail` in `src/_data/site.json` to a public address to display the Shabbat dinner invitation in the introduction. When blank, the introduction links to the Shabbat guide. This is independent of the agent profile.
- Edit the navigation and professional contact details in `src/_data/site.json`. Confirm these details, advertising requirements and listing permissions with HUNT before launch.
- Page introductions live in `src/_content/sections.json`. Articles and area profiles live in `src/_content/guides.js` and `src/_content/areas.js`. The main pages are in `src/_includes/sections/`. Check any school assignment directly with the district.
- The shared layout is `src/page.njk`. The templates in `src/_includes/sections` include the dated sale prices, school rankings. Recheck these periodically, along with the aquarium opening, public programs and links.
- Community Events links directly to the Syracuse JCC and Jewish Federation calendars.
- The itinerary runs locally. Copying a link includes the entries in its URL fragment. Anyone receiving the link can read them.

## Search and discovery

Eleventy builds `sitemap.xml`, `llms.txt` and each page’s structured data from the catalog. The homepage uses `https://jewishsyracuse.com/` throughout. The `index.html` file still works for old links and local previews. Edit `src/public/robots.txt` for crawler permissions.

In `src/_content/sections.json`, set `description` to override the default `intro` for search and sharing without changing visible text. The optional `topics` object maps existing HTML IDs to short descriptions for direct links in `llms.txt` and structured data. Hidden pages carry `noindex` and stay out of both discovery files. Property pages appear in the sitemap only. Run `npm run check` to verify the URLs and anchors.

## Illustrated map

The homepage, Schools, Jewish Life and Things to Do share one illustrated map. Each page has its own settings in `src/_data/mapPresets.json`, keyed by page ID.

Open `/map-builder.html` on your local server. Choose a page and adjust its boundaries, places and visitor controls. Pan and zoom, then click **Use current view** to keep that position. Switch to the phone preview to set a separate mobile view. Selecting a starting district fits the map to that district.

Drafts stay in the current browser. **Reset page** restores the selected page to the settings loaded at startup. **Save to project** in supported browsers lets you select the existing `src/_data/mapPresets.json`. Alternatively, use **Download JSON** and replace that file. Both actions include all pages. Run `npm run build` to apply the file unless Eleventy is already watching it.

The map draws from shared data. Places are listed in `src/_data/homeMap.js`, which takes details from `src/_data/atlas.js` and adds shops of its own. Each place needs a drawing with the same ID in `src/js/illustrated-drawings.js`. `src/js/illustrated-map.js` draws the map, arranges the drawings and applies the page settings. The streets, borders, parks, eruv and hill shading in `src/public/maps/syracuse-home.js` and `syracuse-relief.webp` come from `python3 tools/build_home_map.py`, which needs pyshp 3, shapely 2.1, numpy and Pillow and downloads public source data. The eruv is an approximation. Compare it with [Sha’arei Torah’s map](https://www.stocsyracuse.org/eruv) whenever the route changes.

The homepage sales map shares the main map’s street data. Edit `src/_data/decemberSales.json` to change the homes. The map uses approximate US Census Geocoder coordinates (`lat`, `lng`), with `labelX` and `labelY` giving the price label position as percentages from the left and top. Set `featured` on one home to open there. Each photo key in `src/_data/photos.json` links to the original listing.

The district map on the Schools page uses this same template and renderer. It replaces the neighborhood boundaries with district boundaries and adds the selected district’s schools. Rebuild `src/_data/schoolMap.json` with `python3 tools/build_school_map.py` (pyshp and shapely).

## Economic Development

Add headlines to `src/_data/developments.json` with the source’s publication date (`YYYY-MM-DD` or `YYYY-MM`), headline, source name and direct URL. Arrange entries newest first, moving any stories you want to keep outside the featured section below the first four entries. The first story leads the page, the next three appear beside it on desktop, and the rest follow in file order. The lead uses the Syracuse skyline photo set in `src/_content/sections.json`.

## Travel

The nonstop flight map lives at `travel.html#flights`. The old `micron.html` page redirects there for the print guide’s flight link and to `economic-development.html` for other visits.

Update the airline names and seasonal flags in `src/_data/flights.json` after checking [SYR’s destination directory](https://syrairport.org/destinations/). Group nearby airports by city. The first airport sets the marker. Each city counts once in the introduction, including seasonal destinations. Keep the four regions in order because their map views are set in `src/js/flights.js`.

The map uses [Natural Earth](https://www.naturalearthdata.com/) relief and boundaries and [OurAirports](https://ourairports.com/data/) coordinates. To position a new city, project its longitude and latitude with `+proj=lcc +lat_0=38 +lat_1=33 +lat_2=45 +lon_0=-91 +datum=WGS84 +units=km`. Store `[500 + x / 4, 300 - y / 4]` as its point. Check its label in the overview and regional view on both phone and desktop.

The train and bus map at `travel.html#ground` uses `src/_data/groundRoutes.json`. To refresh it, set `MONTH` to the first day of the desired month in `tools/build_ground_map.py`, move the three cached ZIPs out of `.cache/ground/` and run `python3 tools/build_ground_map.py` with pyproj and Shapely installed. Check service dates, the Maple Leaf continuation, coach shapes and stop codes against the latest feeds. Update the month in `src/_includes/sections/credits.njk` and the browser test times as needed. The map uses the shortest scheduled time by mode from Walsh and a representative alignment for each destination.

## Adding or replacing a photograph

1. Place one high-quality, rights-cleared master in `photos/`. Use a lowercase key such as `village-green.jpg`. JPEG, PNG, WebP and AVIF are supported. Use a source at least 2,160 pixels wide for full spreads, or about 4,000 for a wide cover. Remove private metadata before committing the master to this public repository.
2. Add a matching entry in `src/_data/photos.json` with the description, source link, creator and optional CC BY-SA version. The credits page uses this record. Preserve license terms and confirm the rights cover publication of both the master and its resized copies.
3. Use the key in a guide or template, such as `{{ picture('village-green', 'half') }}`. Use `hero` for full-width covers and `story` for cards. Mark just the lead image as high priority. For property photos, use `photo:village-green` in the homes catalog after deploying the master and its credits.
4. Run `npm run clean && npm run check`. Check important crops at phone and desktop widths. The build generates AVIF and WebP sizes, a progressive JPEG fallback and a portrait crop for the Round Lake cover. It limits each width to the source resolution and strips metadata from published variants.

`tools/images.cjs` caches variants by source content, encoder version and processing code. The first build takes longer. The local cache in `.cache/images` survives clean builds and GitHub Actions restores it across deployments. Only generated files in `_site/photos` go to Pages. Change the master under the same key to replace a photo and refresh its URLs.

Browsers choose a format and size from the rendered markup. The reduced-data media preference caps AVIF candidates at 800 pixels. Where a browser reports data saving or a slow connection, deferred photos also use this smaller set. The main photo can preload immediately. Devices without connection hints use responsive defaults.

## Checks and deployment

`npm run check` verifies palette, generated metadata, sitemap coverage, internal links, generated photo sizes and metadata, assets and the reviewed text snapshots. To accept reviewed wording changes after building, run `python3 tools/check_rendered_text.py --refresh-baseline --from _site` and inspect the changes. Calendar entries and property cards are excluded from the snapshots.

`npm run check:browser` runs Playwright against the built files with local Google Chrome. Set `CHROME_PATH` to use another Chromium executable. The tests block outbound HTTP requests and do not send email.

The Pages workflow uploads `_site` and deploys from main. GitHub Pages must use GitHub Actions as its source for that artifact to be served. The repository root and design studies are outside the deployed build. The December 2026 guide is a separate print edition at its original URL. Its housing tables use the dated October snapshot. The website also includes November city sale data.

## Brand and publication

The public name is Jewish Syracuse. The site is published at `https://jewishsyracuse.com`. Coordinate any migration with Pages and DNS, then update the origin in `src/_data/site.json`, the CNAME and robots files, and the origin and asset checks in `tools/check_build.py`. Regenerate the guide so its links use the new domain.

The print generator reads the website name, origin and agent details from the site data. After running `python3 tools/build_guide.py`, review all 12 pages and copy the root PDF into `src/public/`. Keep the two copies of `og-image.png` aligned when updating the homepage share image. After reviewing these assets, refresh their SHA-256 values in `tools/check_build.py` and the PDF value in `tools/check_palette.py`.
