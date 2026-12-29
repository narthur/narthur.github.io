# Nathan Arthur's Personal Website

## Purpose

Personal website for Nathan Arthur, a full-stack web developer.

Its job is **verification, not discovery**: almost everyone who lands here already
has a reason to look him up — a hiring manager holding his application, someone
who read a link. Design for a 30-second skim by that person. Evidence first,
ornament never.

## Technical Stack

- Astro, static output, no UI framework
- Tailwind CSS (v3, via PostCSS)
- Deployed to Cloudflare Workers static assets at nathanarthur.com

## Design Guidelines

- **Typographic, not card-based.** Structure comes from type scale, hairline
  rules, and whitespace. No boxes, no shadows, no rounded corners.
- **Dark only.** There is no light theme and no toggle. The full palette lives in
  `tailwind.config.js` as seven tokens: `bg`, `ink`, `mute`, `faint`, `rule`,
  `accent`, `warn`. Don't introduce colors outside those. The one exception is
  syntax highlighting, which uses a Shiki preset — see the post body styles
  below.
- `accent` resolves to the CSS variable `--accent`, declared once on `:root` in
  `Layout.astro`. Change the accent there, not in the Tailwind config. Anything
  that needs the accent in plain CSS uses `var(--accent)` so it stays in step.
- Instrument Sans (400, 500) for prose and headings; the system mono stack for
  metadata — stack lists, dates, roles, section labels.
- Section labels are small mono, uppercase, wide tracking.
- Links are body-colored and underline on hover in `accent`. A link inside a
  sentence also carries a resting underline in `mute`, because otherwise nothing
  marks it as a link until it is hovered: `.post a` in post bodies, and
  `text-ink underline decoration-mute underline-offset-[0.25em]` elsewhere. No hover lifts, no
  scroll effects, no entrance animations. Genuine controls (the `/uses` tag
  filter) may take a hover colour change and a `transition-colors`, because a
  control that gives no feedback is an accessibility problem, not restraint.
  The section list on a project page is a control too: its marker for the
  section being read changes colour with a `motion-safe:transition-colors`.
- **Every link opens in the same tab.** No `target="_blank"` anywhere, external
  or not, and therefore no `rel="noopener noreferrer"`. "It's external" is not a
  reason to take the tab away from the reader; nothing here is a form, editor, or
  checkout worth protecting, and anyone wanting a new tab can middle-click.
  `noreferrer` in particular was actively costing us: it strips the `Referer`
  header even on same-tab navigation, so Substack and Pine Peak Digital could not
  see this site as a traffic source. If a future link genuinely needs a new tab,
  it gets `rel="noopener"` — not `noreferrer` — plus a visible cue in the label.
- Every interactive element gets a visible `:focus-visible` outline — the palette
  is custom, so the browser default can't be assumed legible against it.
- All text tokens clear WCAG AA (4.5:1) against `bg`. Check any new colour before
  adding it; `faint` shipped at 3.27:1 once and had to be corrected.
- Measure stays readable (`max-w-prose`); the page column is `max-w-2xl`.
- Always set explicit width and height on images to prevent layout shift.

## Content Guidelines

- The positioning line under the name is also the home page's `<meta
name="description">` and, after the name, every link preview's `og:site_name`.
  It is one constant, `POSITIONING` in `src/site.ts`, so editing it changes
  the search result and the previews too.
- The home page is one screen and lists no projects: three signposts (Work,
  Writing, Uses) point at the pages that do. `/work` carries the tiering —
  `emphasis: featured` entries lead, the rest follow one line each.
- No "open to work" banner — current clients read this site.
- No hard-sell CTA. Contact on the home page is GitHub, LinkedIn and email,
  stated once; Writing is a signpost rather than a contact link.
- Pages carrying AI-drafted prose say so, through `ai: true` in a project's or
  post's frontmatter or the `ai` prop on `Layout`. See `CLAUDE.md`.

## Structure

```text
src/
├── app.css                     # Tailwind entry point, plus the Band title cutout
├── layouts/
│   ├── Layout.astro            # <head>, column, footer links, global styles
│   ├── Subscribe.astro         # newsletter form + Turnstile, on /writing and its posts
│   ├── PostList.astro          # post lists: Featured, archive, Read next
│   └── AccentPicker.astro      # dev-only accent picker
├── pages/
│   ├── index.astro             # home: avatar, positioning, contact, signposts, latest post
│   ├── 404.astro               # emitted as dist/404.html
│   ├── [project].astro         # a project page per src/content/projects/*.mdx
│   ├── work.astro              # every project, the stack over time, GitHub activity
│   ├── writing.astro           # Featured, newsletter list, links elsewhere
│   ├── writing/[slug].astro    # one newsletter post, ending in an author box (avatar, name, POSITIONING) beside Subscribe
│   ├── rss.xml.ts              # RSS feed of the newsletter, full content
│   ├── band-options.astro      # dev only: candidate Sketches side by side, deleted from dist
│   ├── slop.astro              # Slop index
│   ├── slop/[slug].astro       # one Slop post
│   ├── slop/about.astro        # how Slop is made
│   ├── slop/rss.xml.ts         # Slop's own feed, never emailed
│   └── uses.astro              # renders uses.yaml; its <script> is the tag filter
├── content.config.ts           # the `posts`, `projects` and `slop` collection schemas
├── content/posts/*.md          # newsletter posts
├── content/projects/*.mdx      # project pages: prose with charts and screenshots
├── content/slop/*.md           # Slop posts, committed ahead of their date
├── site.ts                     # POSITIONING, the line under the name
├── slop.ts                     # published-only query, feed and disclosure constants
├── post.css                    # post body styles, shared by /writing and /slop
├── describe.ts                 # meta description from a post's opening paragraph
├── similar.ts                  # Recommended posts: embeddings, ranking
├── slop-date.ts                # the Slop publish rule, with its spec
├── uses/
│   ├── filter.ts               # tag/category logic
│   ├── filter.spec.ts
│   └── uses.yaml               # the list itself
└── work/
    ├── work.yaml               # projects and stack spans for /work
    ├── work.ts                 # loads work.yaml
    ├── activity.json           # monthly GitHub counts, written by `pnpm activity`
    ├── chart.ts                # chart geometry (scale, bars, waveform path)
    ├── chart.spec.ts
    ├── commits.ts              # tallies and sums for the project commit charts
    ├── commits.spec.ts
    ├── commits/<project>.json  # monthly commits per repo, written by `pnpm project-stats`
    ├── project.ts              # what a project page's charts share
    ├── detail/                 # project page components: charts and <Shot>
    ├── shots.ts                # screenshot lookup by path
    └── shots/<project>/        # screenshots, shown on project pages
```

`/work` is the one page on the wider `max-w-4xl` column (`<Layout wide>`), because its
charts need the room. The activity waveform and stack chart share a time scale from the
first year in `activity.json` to its last month. The stack chart sits `mx-5` inside the
column so the dotted marks for spans running past either end of the axis fit; the
waveform runs the column's full width, its end labels anchored inside its own box. Each activity layer is scaled to its
own peak. Three of its four layers come from GitHub's per-type counts
(`totalCommitContributions` and friends), which cover **public repositories only** — for 2019
that was 1,004 of 5,491 contributions. The fourth, `private`, is computed as the remainder of
the contribution calendar, not fetched, which is what makes the four exhaustive: a fetched
bucket would drop public issues (85-191 a year lately) and anything GitHub adds later. It is
mostly private client work, and it also carries the 2016-2019 SimpleUpdates work, made under
`su-narthur`, an account whose email is gone and which therefore can't be logged into; its
contribution _calendar_ is public even so, which is the only reason those years register at
all. Repositories in the script's `EXCLUDE` list are subtracted month by month — currently
`tw-todo`, a taskwarrior-to-git sync whose 4,509 machine commits, over five months of 2019,
otherwise buried everything real that year. The committed file is also a **floor**: a finished month is never written lower
than it already reads, because GitHub stops counting a deleted or newly-private repository and
this file is the only record once that happens. `ACTIVITY_REBUILD=1` drops the floor, for when
a field legitimately means something new. To refresh, run `pnpm activity` (needs `gh` logged in
as narthur) and commit `activity.json`; the deploy has no GitHub token, so it is not fetched at
build time. In `work.yaml`, `end: now` means ongoing, a year means ended that year,
and no `end` means a single year. Screenshots named in `work.yaml` live under
`src/work/shots/` (a missing one fails the build); project pages use them too.

A project page is `src/content/projects/<name>.mdx`, served at `/<name>`. Its name,
years, role line, and meta description come from the `work.yaml` entry whose `url` is
`/<name>`, so they are never written twice. Each `##` heading starts a section and
becomes an entry in the sticky "On this page" list, which marks the section being read.
A section holds prose, a chart, or a `<Shot>`; put each chart inside the prose it
illustrates rather than grouping them. The charts (`<CommitsPerMonth>`, `<Repositories>`,
`<CommitShare>`, in `src/work/detail/`) read `src/work/commits/<name>.json`, and the
page's `lanes` frontmatter groups its repositories into rows; any repository no lane names
lands in an automatic "Other repositories" row, so the three charts count the same commits. That JSON comes from local
clones, not GitHub, because client repos can become unreachable: run
`pnpm project-stats <name> <repo dir>...` (archived clones work) and commit the result.
It holds counts only, split into mine and everyone else's, never names or emails, so
other contributors stay off the site.

The newsletter lives here: this site is its primary home, having moved off
Substack in September 2026. Each post is a Markdown file in
`src/content/posts/`, served at `/writing/<file name>`. Frontmatter is
`title`, optional `subtitle`, `date`, and optional `substack`. To publish a
post, add a file; it appears on `/writing` and in `/rss.xml` automatically.

The posts written before the move were imported from a Substack export
(2026-09-18). They keep their Substack slug as the file name, so
`/writing/<slug>` mirrors `narthur.substack.com/p/<slug>`, and their original
URL in `substack`, which the post page shows as "Originally on Substack". New
posts leave `substack` out. Imported images live in `public/writing/<slug>/`
as WebP (GIFs kept as GIFs), written as raw `<figure><img width height>` HTML
in the Markdown so they keep explicit dimensions; follow the same pattern for
new images.

A post can instead open on a **Band**: a generative strip behind its title, drawn
by a Sketch in `src/bands/` and named from frontmatter as
`band: { sketch, seed }`. Either way `pnpm build` writes one tiling asset per
post and the page carries a background-image and no JavaScript; `pnpm dev` shows
it live, with a picker that chooses a Seed and copies the frontmatter line.
`CONTEXT.md` defines the vocabulary and ADR 0001 says why a browser is in the
deploy.

There are **two kinds of Sketch**, and `src/bands/index.ts` is what says which a
name is — `sketches` for raster, `vectors` for vector. A **raster** Sketch draws
pixels with p5, so rendering it needs headless Chromium, and it ships as WebP. A
**vector** Sketch returns geometry, runs in plain Node with no browser at all,
and ships as SVG. Prefer vector unless the image is genuinely a field of pixels
the way `trails` is: a raster Band is resized and lossily encoded on its way to
the reader, which erases anything close to a pixel wide. On `hopfield`, the
median lit pixel measured 158 of 255 as the Sketch drew it and 7 in the asset
that shipped — a 96% loss. ADR 0001 has the per-stage breakdown.

A post can also carry an **Embed**: an interactive piece (a p5.js sketch, say) the reader
actually runs. It is a standalone HTML
page in the same folder, written in the Markdown as that figure pattern with the
image wrapped in `<a href="<page>" data-embed>`. The feed and the email strip
iframes, so they get the still image linking to the live page; on the site, a
script in `writing/[slug].astro` swaps each `a[data-embed]` for an iframe, plus a
caption link back to the standalone page so the way out survives the swap;
`data-embed="bare"` drops that caption, for a static piece like a chart. The
still is PNG rather than WebP because it is what the email shows, and Outlook
does not render WebP. The other post images are WebP and have the same problem;
the still gets the workaround because it is the only thing an email reader sees
of the sketch. Post body styles are in `src/post.css`, built from the
palette tokens. Code blocks are the one place outside the palette: Shiki
highlights them with the `one-dark-pro` preset, and `.post pre` drops the
preset's panel background so the block keeps the hairline border the rest of
the site uses. Real highlighting was judged worth more than a perfect palette
match, but the contrast rule above still binds: only 20 of Shiki's 44 dark
presets have every token clear 4.5:1 on `bg`, so measure before swapping the
theme. Tag every fence with a language or it renders unhighlighted.

The feed carries each post's full rendered HTML with root-relative URLs made
absolute, and uses `trailingSlash: false` so item links (which double as
guids) match the real page URLs. Changing a post's file name changes its URL
and its guid.

`src/uses/` lives outside `pages/` because Astro treats every `.ts` file under
`pages/` as an endpoint.

There is no site nav, and components live beside the data they draw (`src/work/detail/`)
rather than in a components directory. Subpages carry a back link to their parent: "←
Nathan Arthur" on most, "← Writing" on a post, "← Slop" on a Slop post and its about page, "← Work" on a project page. The footer
lives in the layout — its only consumer.

`Layout.astro` renders a dev-only accent picker (colour input, presets, and a
live contrast readout) behind `import.meta.env.DEV`. It is deliberate, not
leftover scaffolding, and it never reaches the build. Keep its script
`is:inline`: a processed `<script>` is bundled into the build whether or not the
component renders.

`@astrojs/sitemap` writes `sitemap-index.xml` at build time, and
`public/robots.txt` points crawlers at it. The sitemap leaves out `/404`,
`/band-render`, `/band-options` and `/card-render` (see `astro.config.mjs`). A new page that
should not be indexed needs adding to that filter. Cloudflare prepends its
managed content-signals block to the served `robots.txt`, so the file in
`public/` holds only our lines.

Post pages pass their date to `Layout` as `published`, which makes the link
preview an `og:type` article with `article:published_time`. Every other page is
`website`. Newsletter posts also pass `author`, which LinkedIn reads from
`<meta name="author">`. Slop posts leave it off: they are AI-written, and an
author tag would credit the writing to Nathan.

Every post also passes `preview`, its Preview image: a 1200x630 PNG at the
post's URL plus `.png`, shown as `summary_large_image`. Other pages share
`public/og.png` as a `summary` square. `scripts/cards.mjs` renders the images
after the Bands, since a card shows its post's Band: `src/pages/cards.json.ts`
lists them from the same collections the pages use, and
`src/pages/card-render.astro` draws one. The script deletes both from `dist/`.
There is no cache: all cards re-render in about 7 seconds. A retitled post keeps
its image URL, so a network that cached the old card needs a manual re-scrape
(LinkedIn Post Inspector, Facebook Sharing Debugger).

A Featured post carries `featured: true`, which Nathan sets by hand; `/writing`
lists those first. Every newsletter post ends with three Recommended posts under
"Read next", which `src/similar.ts` picks during the build. A local embedding
model (transformers.js, pinned to one revision) embeds each post in 150-word
passages. Two posts score as the mean of their three best-matching passage
pairs, so a digest post matches on any one of its sections. No API key is
involved. The model is about 23MB, downloaded on first use into
`node_modules/.cache/transformers`, which CI and deploy cache. Embedding adds
about 3 seconds to the build. Slop takes no part: it neither shows nor receives
recommendations.

The favicon is self-hosted: `public/favicon.svg` is the source and
`public/favicon.png` is rendered from it as the fallback for browsers that don't
take SVG icons. Keep them in step. The mark is a shell prompt — chevron and
cursor — on an 8px stroke over a 64 grid, so every limb is 2px at the 16px
browsers actually draw and nothing thins out to grey. It replaced an "n"
monogram on 2026-09-19: a letterform was legible but said nothing the tab
title doesn't.

## Slop

`/slop` is a separate section of short posts, one link or technique each, written by AI
from Nathan's notes and approved by him before they are committed. It is kept apart from the
newsletter on purpose: its own collection (`src/content/slop/`), its own index and its own feed
(`/slop/rss.xml`). The rss-to-email Worker reads only `/rss.xml`, so Slop is never emailed.
Every Slop page carries `ai` permanently, so the layout shows its notice; each post page also has
a disclosure line under its title, each feed item one at its top, and there are no comments.

Approved posts are committed with future `date`s, one per day. `publishedSlop()` in
`src/slop.ts` drops any post dated after build time, so a queued post has no page and no feed
item yet; the `schedule` trigger in `deploy.yml` rebuilds daily at 12:00 UTC to publish the
day's post. A post goes live at the first build on or after 00:00 UTC of its date, so a push
earlier that day publishes it too. GitHub disables scheduled workflows in a public repo after 60
days without a commit; if that happens, queued posts stop appearing until the workflow is re-enabled
(Actions tab, or `gh workflow enable deploy.yml`). A push or `workflow_dispatch` deploys once,
publishing whatever is due, but does not restore the daily trigger. Frontmatter is `title`, `date`, and optional `link` (the resource). Drafts never
live in this repo: they are written and reviewed in the Obsidian vault and copied here only on
approval.

## Newsletter form

`Subscribe.astro` posts to the rss-to-email Worker at
`mail.nathanarthur.com/subscribe` (double opt-in), guarded by Cloudflare
Turnstile with `data-action="subscribe"`, which the Worker checks. It loads the
Turnstile script itself, so only pages that render the form fetch it. Its blurb
is Nathan's copy; keep it verbatim rather than redrafting it per placement.
`/writing` hides the blurb (`blurb={false}`) because its intro makes the same pitch.

## Comments

Newsletter posts carry a giscus thread, which stores comments as GitHub
Discussions in this repo under the Announcements category. The embed is a
script tag at the foot of `writing/[slug].astro`; the repo and category IDs in
its attributes are public identifiers, not secrets.

`data-mapping="specific"` with the slug as the term keys each thread to the
post rather than to its path, so moving a URL doesn't orphan the thread. The
theme is `transparent_dark`, which lets the page background show through
instead of laying a panel on it — the palette rule applies to the embed as much
as to anything else, and giscus is themeable where a hosted widget usually
isn't.

Chosen over Disqus on 2026-09-20 after measuring what Disqus actually shipped:
its free tier reported `can_disable_ads: ""` and in-thread ads every eight
comments, and the ad network is where the tracking lives — removing it meant
$12/mo. giscus has no ads, no tracking, and the comments stay in a repo Nathan
controls. The cost is that commenting needs a GitHub account, which suits this
audience and would not suit every site.

There is no comment count on `/writing`: the list stays type and rules, and
counts would mean loading the embed on the index too.

## Build

- `pnpm dev` / `pnpm build` / `pnpm preview`
- `pnpm check` (astro check), `pnpm lint` (prettier + eslint), and `pnpm test`
  all run in CI
- `build.format: 'file'` in `astro.config.mjs` emits `uses.html` rather than
  `uses/index.html`, so Cloudflare serves `/uses` directly instead of
  redirecting it to `/uses/`
- Astro drops the whitespace between a line of text and an element that starts
  the next line (`Inspired by` ⏎ `<a>` renders as `Inspired by<a>`). Where
  prettier breaks a link onto its own line, keep the space with `{' '}`

## Traffic

Zone-level analytics are in the Cloudflare dashboard. There is deliberately no
analytics script on the site.
