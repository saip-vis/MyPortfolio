# Saipranav Viswanathan | Portfolio

Serve the ready-to-use site with `python3 -m http.server 5198 --bind 127.0.0.1 --directory dist`. Open http://127.0.0.1:5198/ for the illustrated bedroom. Quick View (#quick) opens the traditional layout. #projects, #about and #contact are direct links.

The bedroom uses portrait and landscape illustrations, canvas rain and steam, optional synthesized rain audio, and GSAP transitions. Edit the paired percentage coordinates in dist/room.js when changing artwork. The monitor opens experience and GitHub. The corkboard opens About. On phones use the top Contact link.

Project artwork launches the introduction. The case study button opens the project immediately. Escape skips a scene. Reduced-motion visitors can opt in with Replay.

The four WebGL scenes live in src/cinema.js. Run npm install and npm run build to regenerate dist/cinema.js and the local GSAP bundle. The page keeps dist/intro.js as a Canvas fallback. The SerpentShaper directory contains its public, static build.

For a visual regression check, verify that both the notebook and its turning page are visible, the stick clears the puck, three strikes clear the foliage, and the aircraft crosses the center. Check both landscape and portrait orientations.

## Project previews

Each project has a 2-second, 30 fps silent clip and a WebP poster. The cards fetch video on mouse hover or keyboard focus. Full intros still run interactively. The HyperFrames compositions in dist/previews use the same Three.js scenes via the hf-seek handler in src/cinema.js.

To regenerate after rebuilding, serve dist at http://127.0.0.1:5198/ (or set PREVIEW_URL), then run node src/render-previews.cjs with Playwright, Chrome, FFmpeg and cwebp available. This local exporter samples the composition timeline directly. The site only needs the built dist folder.

## Local traffic dashboard

Run `python3 analytics.py` with Python 3.10 or later. Use http://127.0.0.1:5199/ for the instrumented portfolio and http://127.0.0.1:5199/analytics for the dashboard. The older static preview and static hosting do not collect counts. This runs on loopback only. Do not expose the development server or the dashboard to the internet.

Daily totals are stored outside the site in .analytics/counts.sqlite, excluded from Git. No visitor IDs, URLs, IP addresses, or cookies are saved by this counter. It honors Global Privacy Control and Do Not Track. Visits are page loads, including repeats. Project opens are direct clicks from the room or Quick View. Automatic transitions, hover previews and replays are excluded. GitHub clicks measure outbound clicks from this portfolio only.

To collect public traffic later, the deployment needs a persistent event store and an authenticated reporting interface. The static site stays uninstrumented unless the server supplies the metrics meta tag.
