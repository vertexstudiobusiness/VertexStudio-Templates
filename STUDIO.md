# Vertex Studio gallery

## Scope and priorities

The Render homepage is a directory of 16 independent websites. At the start of the redesign the root, Main, gallery CSS and JavaScript, and each demo's index matched the corresponding deployed files. The four category directories contain authoring projects, including React components such as booking dialogs, menus, shopping features and galleries. The slug directories contain public builds. Editing one of these builds would change the product a visitor is trying to evaluate.

1. Preserve every link, template name, category, search term, date and saved slug. Keep the four business categories and email contact visible. The template grid must work without motion.
2. Introduce a recognizable studio on the first screen. Put a genuine demo on the monitor, keep the existing editorial typography, and carry the ivory, teal and brass colors into keys, controls and shadows. Keep the original valley engraving in About.
3. Let people browse immediately. The screen and caption open a live site. The arrows cycle the current collection. Search supports accents, multiple words and template codes. Enter moves to the results. Favorites stay local to the browser and can still be toggled in memory if storage fails.
4. Check narrow screens, keyboard focus, fallback links and asset requests before publishing. Render serves static files from the repo root. No frontend build or separate CMS is needed.

## Reference review

These are design influences. No reference project models, footage, brand marks or application code are shipped.

- [Dhamtari Roadways](https://github.com/alagappan567/bus-3d-ticket-booking-website-showcase) pairs a warm racetrack and oversized vehicle names with compact blue booking controls. The camera follows an actual door and aisle into the seat view. Its published notes describe React Three Fiber, shared Zustand state, GSAP, instancing and adaptive resolution. The important mobile lesson is to reserve visible space above the controls. Our studio stacks on a narrow screen and uses one source of truth for the visible product and link.
- [Roost](https://github.com/alagappan567/shoe-showcase) carries a selected shoe through a saturated hero, an exploded view, packaging and a final walk. A changing background and condensed type keep that object legible. Direct Three.js, springs and GSAP handle different kinds of motion, with Rapier reserved for the finale. We use a fixed desk and change its screen. A short transition signals selection, then the design stays still for inspection.
- [Bayline](https://github.com/alagappan567/bayline-showcase) moves from a reflective night forecourt to numbered bays, a paint studio, racing, airflow and booking. Its one canvas, progressive room loading and baked effects avoid rebuilding each scene as its own app. Vertex uses a single camera path and shares the same screenshots across the gallery. A pinned journey would put unnecessary distance between search and the results.
- [Alagappan SP](https://github.com/alagappan567) uses a graphic SVG identity. The wider body of work uses different settings for different products. The three showcase repositories publish screenshots, build narratives and pseudocode. Their private production implementations were unavailable for inspection. The Vertex desk is based on the activity of designing websites.
- [Walk-In](https://github.com/Motionsites-AI/walk-in-skill) links six environments. The bakery changes from architectural overview to counter detail, the gallery aligns a corridor with individual works, and the gym, tea house, barber and tower use different paths through space. Its frame-based approach keeps a time value tied to the view. Here the position comes from horizontal input within the scene. Vertical scrolling remains native and the first frame is usable immediately.
- [Cinetic](https://github.com/Leonxlnx/cinetic) is film tooling. Its image wall converging into a mark, motion treatments and review workflow emphasize readable key poses. We apply that idea with a brief change of screen and a rest state. A Remotion export pipeline and soundtrack would add little to an interactive directory.

## Maintaining the site

Edit index.html and gallery/catalog.js, then run `python tools/sync.py` to refresh the static links and Main/index.html. Slugs match the deployed directory and the WebP in gallery. Use 960 × 675 screenshots. DM Sans is served locally under gallery/OFL.txt. The canonical URL points at Render.

The optional scene uses nine orthographic views 4° apart. The initial poster is ordinary HTML. CSS maps the screenshot onto the display using projected corners. Only requested angles load. At most nine 1000 × 750 images are retained, roughly 26 MiB of decoded RGBA pixels before browser overhead. There is no idle render loop. This limits rotation to 32° in exchange for consistent lighting, independent screen content, and compatibility without WebGL. Reduced motion and browser data saving keep the original angle. The cards, controls and dialog remain HTML so text and focus never depend on drawing pixels.

To reproduce the renders from the repository root, use Blender 4.3, ImageMagick and Node. Keep intermediate files outside the published tree.

```sh
project="$PWD"
mkdir -p ../vertex-render
cd ../vertex-render
set -- 0 -1 1 -2 2 -3 3 -4 4
blender -b -P "$project/tools/studio.py" -- "$@"
MATTE=1 blender -b -P "$project/tools/studio.py" -- "$@"
sh "$project/tools/pack.sh" "$@"
```

If the default camera changes, update the initial #screen rule in gallery/studio.css using view0.json as well. Run the gallery locally with `python -m http.server 8010`. In a second terminal with Python Playwright installed, use `python tools/check.py chromium --camera`. Substitute firefox or webkit for the other engines. The checks cover both entry points, 320–1440 px widths, links, controls, storage, reduced motion, the no-script directory and optional camera traversal. Also inspect the desk silhouette and the monitor edge at the extremes. Demo-specific payment, booking and form submissions are outside these checks.


## Glass gallery

Both entry points share gallery/glass.css and gallery/halo.js. The glass loop uses a WebGL 2 fragment shader with an orthographic tube profile. It follows the studio camera angle and scroll position. The still in gallery/studio/halo.webp is a frame from this renderer. It remains in place for reduced motion, data saving and missing graphics support. The monitor and every demo link work independently of the shader.

The entrance uses locally served GSAP 3.13.0 under the [GSAP standard licence](https://gsap.com/standard-license/). Instrument Serif Italic is served as a Latin WOFF2 subset under gallery/serif-LICENSE.txt. No bundler or external font requests are required.
