# tuimedia.nz

The Tui Media website. One hand-written HTML file, no build step, no framework,
deployed on Vercel.

## Layout of the repo

- `wireframe/` — **the deployed site**. This is Vercel's root directory, so
  `wireframe/index.html` is served at `/`, `wireframe/api/` at `/api/`, and so on.
  The folder name is historical; renaming it means changing the Root Directory
  setting in the Vercel project at the same time.
  - `index.html` — the whole site: markup, styles and script in one file.
  - `work/index.html` — every case study at `/work`, linked from the menu, the
    footer and the home page's case studies: Johnson Residential, ATK Detailing
    Sky Automotive, Landscape Transformers and Brook Waimārama Sanctuary, from
    `js/cases.js`. (A client can be marked `hidden: true` until it has footage.)
    Laid out as a grid, two to a row (one on a phone), three across when there are
    exactly three, and an odd last card centred, so nothing sits on its own: each client's picture
    with their name and trade under it on the left, linking to their case
    study. `/work#client-name` lands on that client's card. The home page has
    the same grid.
  - `work/case/index.html` — one case study at a time, at
    `/work/case/?client=atk-detailing`. Clicking a card on the home page or `/work`
    opens it. The client's name and summary, then their videos as vertical cards
    (four across on a desktop, two on a phone): tap one and it plays with sound,
    tap again to pause, one at a time, and nothing downloads until a card is
    tapped. Then a row of facts (client, industry, what we made), and a link back
    to the list and on to the next client. An unknown or hidden client goes back
    to `/work`.
  - `js/cases.js` — the case studies themselves, read by `/work` and
    `/work/case/`, including each client's `clips` (names in `media/work/`). The
    home page's cards are written into `index.html` by hand, so a new client goes
    in both. A client who isn't ready yet gets `hidden: true`; to bring them back,
    take it off and add their card to `index.html`.
    A client with stills rather than vertical clips (Brook Waimārama Sanctuary) lists
    `stills` instead: landscape 16:9 pictures, `media/<name>.webp` at 2400 wide plus a
    `-thumb.webp` at 1600 for the card. The first fills the page width, the rest sit
    two across (one on a phone).
  - The home page shows at most four case studies (Johnson Residential, ATK
    Detailing, Landscape Transformers, Brook Waimārama Sanctuary); `/work` shows
    every one in `js/cases.js`. Every case study has stills: landscape `stills`
    (16:9, the first as the hero) or, where the footage is vertical, `stillsTall`
    (720x1280 grabs from the 4K masters, caption-free frames, four across like the
    video cards), then the client's videos if they have any.
  - `js/nav.js` — the menu on phones and tablets, loaded by every page. Above
    960px the page links sit in the nav pill; below it they used to be hidden
    with nothing in their place. Now a round menu button opens the same links as a
    panel, and "Book a free call" moves out of the bar into the bottom of that
    panel (the same element, moved, so the home page can still turn it into "Back
    to site" on the form). On a wide screen it goes back to the end of the bar. The
    script adds the button and its styles, so a page with script off keeps the
    plain bar with the booking button in it.
  - `monthly-content/index.html`: the one service page (Start, Grow and Scale
    packages), linked from the home page card and the menu. A package button
    goes to `/?package=grow#book` (and so on), which picks that package in the
    form's "Which package?" question. `/video-ads` redirects to `/` and
    `/testimonial-films` (retired Nov 2026) to `/monthly-content` (vercel.json).
  - `events/index.html` — a short noindex note saying event films have moved to
    arloradford.nz (Nov 2026), along with weddings. Every footer also links there.
  - `/monthly-content` runs: the packages, real client clips, who's filming,
    then the questions. Keep the page's wording and order our own: it was
    reworked in Nov 2026 because it had drifted too close to another
    studio's retainer page.
  - Every page but the home page opens on the hero's pill naming the page
    (About, Monthly content, Video ads, Case studies) above its own headline.
  - Buttons, on every page: the label and nothing else, no arrow or icon. A
    solid button inverts to its outline on hover; an outline button fills.
    Only the colours change, nothing moves.
  - `js/` — `lenis.min.js` (Lenis 1.1.20, MIT, self-hosted) and `smooth-scroll.js`,
    the small script every page loads to give the mouse wheel and trackpad
    inertial scrolling. Touch and reduced-motion visitors keep native scrolling.
    Remove the two `<script>` tags to switch it off. Pages jump through
    `window.__lenis.scrollTo` rather than `window.scrollTo`, so the two don't fight.
  - `about/index.html` — the About page at `/about`, generated from the same
    template as the two service pages.
  - `css/loader.css` and `js/page-transition.js` — the page curtain on every page
    but the home page (which has its own inline). Clicking through to another
    page on the site drops the curtain, then navigates; the next page lifts it.
  - `css/service.css` — shared by the two service pages: the site's tokens, nav,
    buttons and closing panel, plus the offer card, timeline and FAQ from
    `index.html`, copied rather than shared, so a change there needs making here too.
  - `img/` — logos, marks and the founder portrait, all WebP.
  - `media/` — case-study clips and their poster frames.
  - `fonts/` — the self-hosted Bricolage Grotesque subsets.
  - `api/enquiry.js` — serverless function behind the booking form.
  - `vercel.json` — cache and security headers.
- `assets/`, `logo/` — brand source artwork the web assets are derived from.
- `videos/`, `videos-compressed/` — the video masters (git-ignored, kept locally).
  The web-ready cuts in `wireframe/media/` are made from these.
- `PALETTES.md` — the blue palette that ships, and the purple one that doesn't.

## Running it

```bash
python3 -m http.server 8777 --directory wireframe
```

Absolute paths (`/img/…`, `/fonts/…`) mean it has to be served, not opened as a
`file://` URL.

## The two views

`index.html` holds both `#home` and `#book` and swaps between them with a
click-driven router. Moving between the page and the form adds a history entry
(`pushState`), so the browser's Back button closes the form and lands the visitor
where they were on the page, as does "Back to site"; the logo goes to the top.
Don't switch it back to `replaceState`: that made Back skip the home page and take
the visitor off the site, back to the ad or search result they came from. The
curtain that plays on first paint is the same element that plays between routes,
driven by one state machine with a timer backing up every `animationend`, so a
swallowed event can't leave the site looking dead.

The book view is a two-step lead qualifier. Step 1 asks the qualifying
questions (what the business does, what a new customer is worth, monthly ad
budget, room for more work, who signs off, package, timing); "Next" checks them
before step 2 asks for name, business, phone, email and notes. It validates client
side, posts JSON to `/api/enquiry`, and that function emails the details through
Resend. A lead with customers worth under $3,000 or no ad budget still sends, but
sees a "probably not a fit yet, I'll email you" thank-you, and the email subject
reads "Check fit" instead of "Call back now". That rule lives in both
`index.html` (`looksUnfit`) and `api/enquiry.js`, so a change goes in both. Spam is
caught by an off-screen honeypot field and a minimum time on the page; both are
answered with a quiet 200 and nothing is sent. It needs `RESEND_API_KEY` in the Vercel project's environment variables.

While it sends, the button reads "Sending…" (the function waits on the email and the
CRM, which can take a few seconds). If the send fails, the error offers a `mailto:`
link with every answer already in the email body, so the lead isn't lost.

Three custom events go to Vercel Web Analytics: `Form opened` (once per visit),
`Form step 2` and `Enquiry sent` (with the package and the fit), for a click → form → sent funnel. Custom
events only appear on a Vercel Pro plan; on Hobby they're quietly dropped.

## Performance

The page carries no media on first load. Concretely: ~144KB of HTML and ~215KB of
everything else, and nothing from `media/`.

That rests on a few decisions worth not undoing:

- **Nothing is embedded as a data URI.** Images live in `img/` as WebP so they are
  cached across visits instead of being re-downloaded inside the HTML every time.
- **The home page's case studies** are a grid of cards, two to a row, the same
  as `/work`: a picture, then the client's name and trade under it, linking to
  that client's case study. The pictures are the vertical poster frames from
  `media/`, cropped to 16:9 and lazy-loaded. When landscape stills exist, swap the `src` in
  `index.html` and the `image` in `js/cases.js`. Keep them still images, not
  video. Nothing on the home page plays by itself, so a first load fetches no clips. (The hero's pointer
  trail is the one exception, and it only starts once the mouse enters the hero.)
  Putting `autoplay` on a `<video>` makes the browser fetch it on load whatever
  `preload` says, so don't.
- **Every `<img>` carries `width` and `height`,** so nothing shifts as the
  logos and the portrait decode.
- **The font is self-hosted** and the latin subset is preloaded. Google Fonts cost
  two extra connections and a chained request on the critical path. At 77KB it's
  the slowest part of first paint on a phone, and it was looked at: it carries
  two variable axes (optical size, used by the headings, and weight). Trimming
  the weights to the 400–700 the site uses saves 5%, dropping unused OpenType
  features 8%, both together about 10KB. Not worth a font that renders
  differently, so it ships as it came.
- **`vercel.json` sets the cache headers.** Vercel's default for static files is
  `max-age=0, must-revalidate` — every asset revalidated on every visit. Fonts are
  immutable for a year; `img/` and `media/` are cached 30 days with
  stale-while-revalidate, so a replaced clip under an existing filename takes up to
  a month to propagate. Rename the file if it needs to be immediate.

**Replacing a file under the same name doesn't reach people who've already seen
it.** `img/` and `media/` are cached for 30 days, so a changed picture needs a new
filename (that's why the case study covers are `-cover.webp` and the cards
`-thumb.webp`: the old `-poster`/`-card` files were replaced, and browsers held on to
the soft versions). The other way, used since the Nov 2026 quality pass, is a
`?v=` on the URL: every still, card, cover, case clip, trail cut and the portrait
is requested with `?v=3` (`?v=2` for `img/arlo-radford.webp`), set in `index.html`,
`about/index.html`, `js/cases.js` and the `V` constant in `work/case/index.html`.
Re-export under the same names and bump the number in those places. Scripts in `js/` are revalidated on every load
(`max-age=0, must-revalidate`); they used to be cached for a day, which is how a
browser could keep an old `js/cases.js` with no stills in it while the page around it
had moved on. The pages load `js/cases.js?v=3` and `js/nav.js?v=2` to push past the
copies cached under the old rule; bumping the number is only needed if that ever
happens again.

Video masters are re-encoded twice, because the two surfaces want different
things. The home-page marquee is silent wallpaper — small, muted, many at once
— at 608x1080, CRF 28, 25fps, no audio, `+faststart`:

```bash
ffmpeg -i in.mp4 -an -c:v libx264 -preset slow -crf 28 -profile:v high -level 4.0 \
  -pix_fmt yuv420p -vf "scale=608:1080:flags=lanczos" -r 25 -g 50 \
  -movflags +faststart out.mp4
```

**Where every picture comes from.** Never make a web file from another web file
or from `videos-compressed/`: each extra generation of compression is what made
the site look soft. The landscape stills are Arlo's 4K Resolve stills (3840x2160
JPG), downscaled once: `media/<name>.webp` at 2400x1350 q88 and the card at
1600x900 q88. The vertical stills, the ATK and Sky cards and the clip covers are
frames from the 4K masters on the Extreme Pro (`<client>/…/04 Export` or
`04 Final Renders`), not from the web clips. The founder portrait is
`assets/about-arlo.jpg` at 1800 wide, q90.

`media/work/` holds the cuts with sound that the case study pages play: vertical
at 720x1280, CRF 22, 30fps, AAC 160k, encoded straight from the master, each with
a `-cover.webp`. The cover is a frame at 1s at the clip's full 720x1280 (WebP
q90): the cards show it up to 250px wide, which is 500+ real pixels on a phone.
Don't shrink them. A 5:4 landscape cut (listed under `clipsWide`) is 1080x864,
CRF 23, and sits two across under the vertical ones. This is how the clips are made:

```bash
ffmpeg -i master.mp4 -c:v libx264 -preset slow -crf 22 -profile:v high -level 4.1 \
  -pix_fmt yuv420p -vf "scale=720:1280:flags=lanczos" -r 30 -g 60 \
  -c:a aac -b:a 160k -ac 2 -ar 48000 \
  -movflags +faststart media/work/out.mp4
```

The hero's cursor trail gets a third, tiny cut in `media/trail/`: 264px wide
(sharp at 2x on the largest 132px tile), four seconds from 1s in so nothing opens
on a fade, 24fps, silent, ~100KB each and ~1MB for the set. It is only fetched
once a mouse first enters the hero, and never on touch or reduced motion. The
trail plays the `clips` list in `index.html`, which only names clients that have a
case study; a new clip needs its cut here, under the same name:

```bash
ffmpeg -ss 1 -t 4 -i master.mp4 -an -c:v libx264 -preset slow -crf 26 \
  -profile:v high -level 3.1 -pix_fmt yuv420p \
  -vf "scale=264:-2:flags=lanczos,fps=24" -g 48 -movflags +faststart \
  media/trail/in.mp4
```

Each trail cut also has a first-frame poster, `media/trail/in.webp`, at q85.

Never export a poster or cover at half size. This ffmpeg has no webp
encoder and `sips` only reads the format, so the frame comes out as PNG and
Pillow converts it.

## Motion

One easing token, `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. No libraries.

- **Entrance reveals**: `[data-anim]` fades and rises, one-shot via
  IntersectionObserver. Siblings stagger 60ms apart, set in JS as `--anim-delay`.
  A sweep in the scroll painter reveals anything scrolled past outright, so anchor
  jumps and scroll restoration can't leave content stuck invisible.
- **The process rail** is tied to scroll position rather than a clock, so it
  reads the same going back up the page.
- **Both marquees** are CSS animations running one way. Each has its run
  duplicated in JS so -50% lands exactly on the copy and the loop is seamless.
  The logo strip is a centred third of the page (60% on tablet, 86% on phones)
  with faded edges.
- **The hero trail** drops a clip under the pointer every 80px of travel from a
  fixed pool of 14 tiles, each popping in, drifting the way the pointer was
  heading and shrinking out over 1.1s. Mouse only, off for reduced motion,
  posters only with Save-Data.
- **Hover motion is gated** behind `(hover: hover) and (pointer: fine)` so taps
  don't fire it on touch.
- **The cursor** is an accent dot (navy over solid accent buttons), done with the
  CSS `cursor` property, mouse and trackpad only. It is declared in both
  `index.html` and `work/index.html`, so a change to it goes in both.
- **Reduced motion** drops movement and keeps meaning: shorter reveals, the
  logo strip stopped, and the case strip slowed to a crawl.

## Conventions

- Copy follows the voice rules in `Tui_Media_Rebrand_Master_Reference.md`: plain,
  casual, no em dashes. Reviews are quoted exactly as written.
- Type and spacing run off tokens at the top of the stylesheet (`--t-*` for type,
  `--s-*` for space, `--frame` for the page edge, `--content` for where content
  stops). Change those, not the individual rules.
- Breakpoints at 1024px (pad spacing), 900px (process, team, intro and
  what-you-keep stack), 700px (fit and two-ways cards stack) and 620px (tighter
  nav, smaller cases).
- **Button labels appear twice.** Each button's `.btn-label` holds the label in
  two spans (the second is hidden, left from the old hover slide), so changing
  button text means changing it in both.

## SEO

- `/work` is in the menu and footer but absent from the sitemap, and carries both a
  `noindex` meta and an `X-Robots-Tag` from `vercel.json`. None of that is a lock —
  anyone with the URL can open it. It is unlisted, not private.
- Canonical, `og:url`, the sitemap and every `@id` in the JSON-LD point at
  `https://www.tuimedia.nz/`, which is what the apex redirects to. If the primary
  domain in Vercel is ever switched to the apex, all four have to move with it.
- The JSON-LD graph is ProfessionalService, Person, WebSite, WebPage and FAQPage.
  The FAQ answers there are duplicated in the markup and have to stay in step.
- Inner pages carry their own full graph (Google reads each page alone, so an
  `@id` pointing at the home page is not enough): WebPage or AboutPage,
  BreadcrumbList, then Service (with the business inlined as provider) or Person.
- Titles lead with the search phrase, then `| Tui Media`. Keep them under 60
  characters and descriptions under 160. Title, `og:title`, `twitter:title` and
  the JSON-LD page name match.
- `llms.txt` is a plain summary for AI search tools. Its prices must match the
  service pages. `404.html` is served by Vercel for any missing path and is
  `noindex`. `robots.txt` keeps crawlers out of `/api/`.
- There is deliberately no `aggregateRating`. Google does not allow a business to
  mark up reviews of itself on its own site, and the "5.0 from 14 Google reviews"
  line stays as plain text for that reason.
