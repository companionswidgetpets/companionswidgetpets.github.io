# Companions website

The website for **Companions - Widget Pets**, the aquarium and garden Home Screen widgets for iPhone:
<https://companionswidgetpets.github.io>. A static site built with [Astro](https://astro.build),
published free by GitHub Pages, written to be read by people, search engines and AI assistants
alike.

Every page opens in open water, or in a garden: the sea fills the top of the window with fish
going about in it, and pales into the white that the rest of the page is written on. On the
home page it fills the whole window, and scrolling pulls back from it until all of it is the
widget on an iPhone. Everything that swims or flies on the site is live, drawn by a port of the
app's own swim pattern, swim areas, prop placement, bubbles, bugs and petals
(`src/scripts/tank.js`), so the website shows what the app shows.

## Working on it

Requirements: Node 22.23.4 or newer (`brew upgrade node@22`), and Python 3 for the sync script.

```sh
npm install          # once
npm run dev          # http://localhost:4321, rebuilds as you edit
npm run build        # writes the site to dist/
npm run preview      # serves dist/ the way GitHub Pages will
```

### Where things are

| Path | What |
|---|---|
| `src/pages/[...locale]/` | One file per page or route, each built once per language: `index.astro` (home), `help/`, `blog/` (with `rss.xml.ts`, the feed), `packs/`, `gardens/`, `styles/`, `whats-new/`, `press/`, `support.astro`, `privacy.astro`. The two 404 pages are outside it: `src/pages/404.astro`, and `src/pages/[locale]/404.astro` for the other languages |
| `src/i18n/` | The languages (`locales.ts`) and every word of the pages and components: `en.ts` is the original, with one file of the same shape per language (see "Languages" below) |
| `src/content/help/*.md` | One question and answer per file, in English; the file name is the URL (`/help/<name>/`) |
| `src/content/blog/*.md` | Blog posts (`/blog/<name>/`): app picks, Home Screen ideas, fish, guides to the app and troubleshooting. The blog used to be "Guides"; the old `/guides/` addresses redirect (`redirects` in `astro.config.mjs`) |
| `src/content/news/*.md` | Release notes, one per version (`/whats-new/<name>/`) |
| `src/content/i18n/<language>/` | The translations of those three folders, file for file |
| `src/content.config.ts` | The frontmatter each kind of entry must have |
| `src/components/` | `Hero` and `Phone` (the home page's sea, and the phone it turns into), `Opening` (how every other page begins) with its plants in `Bed`, `Shore` (how every page ends), `Tank` (a widget, live), `Shoal` (every animal in one crowd), `PackGrid`, `PostRows` (blog posts in a list), `Badge`, `TopBar`, `Footer`, `NotFound` and `Analytics` |
| `src/layouts/Base.astro` | The page shell: metadata, Open Graph, JSON-LD, Smart App Banner, fonts, the colours of the page's water |
| `src/lib/` | `content.ts` gives a page its help answers, blog posts and release notes in its own language. `scenes.ts`, `water.ts` and `beds.ts` decide what a page opens in (see "The design"), and `scene.ts` hands that to `tank.js`. `tanks.ts` has the ready-made tanks, `pictures.ts` the fish and props at the size they are drawn, `fit.ts` and `phrases.ts` make headlines fit and break well in every language |
| `src/middleware.ts` | Marks where Japanese headings may break, as the pages are built |
| `src/scripts/` | `tank.js` (the simulation), `hero.js` (pulling back from the sea on the home page), `site.js` (the menu on a phone), `analytics.js` (visitor statistics) |
| `src/styles/global.css` | Design tokens (light only, like the app), titles, sections, lists, buttons and prose. `scene.css` beside it has what `tank.js` draws |
| `src/data/*.json` | Facts pulled from the app by the sync script, plus `app.json` (hand-kept facts: version, new packs, URLs, languages) |
| `src/assets/` | Pictures that go through Astro's image pipeline (fish, props, the two reefs of the home page, phone, icon, screenshots) |
| `public/` | Served as-is: fonts, `robots.txt`, `llms.txt`, icons, `og/` (the social card in each language) |
| `tools/` | `sync-from-app.py`, `footprints.swift`, `check-i18n.mjs` (checks the translations), `shots.mjs` (headless screenshots), `og/` (social cards, one per language) |

### Writing a help answer

Create `src/content/help/<url-slug>.md`:

```md
---
question: "How do I …?"              # the page title and H1, as people ask it
summary: "One or two sentences that answer it."   # meta description, list text, FAQ schema
category: widgets                     # see content.config.ts for the list
order: 10                             # position within the category
featured: false                       # true lists it on the support page (keep to about nine)
updated: 2026-11-09
related: ["another-help-slug", "/blog/some-post/"]
---
The full answer in Markdown. Numbered steps can use <ol class="steps"> … </ol>.
```

One question per page, answered in the first two sentences, with facts taken from the app.
The six questions on the home page are named in `src/pages/[...locale]/index.astro` (`asked`).
Release notes work the same way; their fields are in `src/content.config.ts`.

### Writing a blog post

Create `src/content/blog/<url-slug>.md`. The slug is the address in every language, so make
it the English search phrase (`best-aquarium-widget-apps-iphone`).

```md
---
title: "The best aquarium widget apps for iPhone in 2026"   # <title> and H1; about 50 characters
description: "One or two sentences, about 150 characters."    # meta description and the line under the title
published: 2026-11-09
updated: 2026-12-01                   # optional, when the post is revised
category: app-picks                   # app-picks, home-screen, fish, guides or troubleshooting
order: 1                              # position within its topic
featured: true                        # true puts it first on the home page (keep to three)
tank: { style: minimal, size: medium, fish: [clownfish, regal_tang], complication: time }
related: ["another-post-slug"]        # suggested at the end, before others on the same topic
---
```

The `tank` is what the post opens with: the page is in its water, with its fish in it (any
style id from `styles.json`, up to five species ids from `species.json`), and in lists the post
stands beside one of them. In a guide to the app the fish are in a live widget instead, in the
given size (`small`, `medium`, `large` or `watch`), with the props of the Explore page's
ready-made tank in that style. Add `habitat: garden`, and give it bugs instead of fish, for a
garden. The home page shows six posts: the featured ones, then the ones named in
`src/pages/[...locale]/index.astro` (`classics`).

The topics' names live in `src/i18n/<language>.ts` under `blog.categories`; adding a topic means
adding it there and to `blogCategories` in `src/lib/blog.ts`.

Write for search first: the title is what someone would type, the post answers it in the
opening paragraphs, and the headings and the closing questions ("Questions people ask", as
`###` headings) carry the phrases people search with. Link to other posts and help answers
with site paths (`/blog/standby/`, `/help/battery/`). Anything said about another app must
come from its App Store listing; say when it was checked. Companions is ours, and posts say
so where they compare it.

A post appears in another language when `src/content/i18n/<language>/blog/<same-slug>.md`
exists, with only `title` and `description` in its frontmatter. A language's blog page,
its feed and the Blog link in its top bar and footer appear once it has at least one
translated post (`blogLocales()` in `src/lib/content.ts`), so a language never shows an
empty blog. Before publishing, `node tools/check-i18n.mjs --dist` catches a translated post
that links to one not yet translated.

A new answer is published in English at once. It appears in another language when
`src/content/i18n/<language>/help/<same-slug>.md` exists (see "Languages"); until then that
language simply does not have the page, and `npm run check:i18n` lists what is waiting.

### Languages

The site is published in ten languages: English at the root (`/help/`), and German, Spanish,
French, Portuguese, Russian, Japanese, Korean, Simplified Chinese and Traditional Chinese
each under its own folder (`/de/help/`, `/ja/help/`, `/zh-hans/help/` …). The addresses are the
same in every language apart from that folder.

Words come from three places:

| What | Where | Notes |
|---|---|---|
| Fish, pack, prop and style names | `src/data/*.json` | Pulled from the app by `npm run sync`, in all of the app's languages |
| Pages and components | `src/i18n/<language>.ts` | Exactly the shape of `en.ts`. A sentence that varies with a count or a name is a function, so each language orders its words and chooses its plurals itself |
| Help answers, blog posts, release notes | `src/content/i18n/<language>/{help,blog,news}/<slug>.md` | Frontmatter holds only the words (`question` and `summary`; `title` and `description`; `title` and `summary`). Order, category, dates and related links are read from the English file. Links into the site carry the language's folder (`/ja/help/battery/`) |

Three rules keep the translations right:

- **The app's words are the site's words.** A button, menu or page of the app is written exactly
  as the app shows it in that language (`Localizable.xcstrings` in the app repo), and iOS's own
  labels as Apple writes them. The privacy policy is the app's translated policy, word for word.
- **A page is published in a language only when it has been translated.** There is never an
  English page under another language's address.
- **`npm run check:i18n`** compares every language with the English: the same entries in
  `src/i18n/`, the same headings, steps and links in each Markdown page, and no link that
  leaves its language. `npm run build` runs it first and stops if it finds an error.
  `npm run check:i18n -- --strict` also fails on pages still waiting for a translation, and
  `node tools/check-i18n.mjs --dist` checks the built site (language tags, canonical and
  hreflang links both ways, the sitemap, every internal link).

After changing English text, change it in each language too: for `en.ts` the check fails
until every language has the entry; for a Markdown page the translation is yours to keep in
step.

To add a language: add it to `src/i18n/locales.ts` (and to `drafts` there, which keeps it off
the published site while it is being written; `I18N_DRAFTS=1 npm run dev` shows drafts),
write `src/i18n/<code>.ts` and register it in `src/i18n/index.ts`, translate
`src/content/i18n/<code>/`, add Apple's badge in that language as
`src/assets/badge/app-store-badge-<code>.svg`, run `npm run og` for its social card, and take
it off `drafts` when `npm run check:i18n -- --strict` passes.

### Keeping the site true to the app

```sh
npm run sync                                     # app repo at ../companions
python3 tools/sync-from-app.py /path/to/companions
```

This copies every fish and prop picture and reads the app's source for the species, packs
(and which are free), styles and palettes, props (with each picture's opaque footprint, so
props stand where the app stands them) and the Explore page's ready-made tanks and gardens, writing
`src/data/*.json`. Run it after adding a fish, a prop or a style to the app, then build.
It asserts the counts it expects (86 species, of which 18 are bugs, 18 packs, 11 styles, 40
props, and per size a Christmas tank, six for any time of year and seven gardens) and fails
loudly if the app changes shape.
The two glass styles, Clear Glass and Frosted Glass, have no water for the site to draw,
so `styles.json` lists the nine waters. To sync only what has shipped, point it at a
checkout of the release tag (`git clone --shared --branch v5.2 ../companions /tmp/app`).

Hand-kept facts live in `src/data/app.json`: bump `version` and `versionDate` with each release
and add a release note under `src/content/news/`. Packs listed in `newPacks` there are marked
"New pack"; take them off when they no longer are.

Fish and bugs share the same files. A pack's `habitat` is `tank` or `garden`, and that decides
where it is shown: fish packs on the home page and `/packs/`, bug packs on `/gardens/` as well.
A new pack needs the water its page opens in (`packStyle` in `src/lib/tanks.ts`), and a true
line about each animal in `pack.facts` (`src/i18n/`), which on a pack of bugs is all that is
said about it.

### The design

The look is called open water. A few rules keep it from filling up again:

- A page opens in water or in a garden, which pales to white. The rest is plain text on that
  white: one idea to a section, hairlines between the things in a list, no boxes, no labels
  over the headings.
- The only decoration is alive. Animals keep below the words, and what grows stands at the
  sides.
- Every page ends on the shore: the App Store badge, and someone walking past it.
- Colours, sizes and spacing are the tokens at the top of `src/styles/global.css`. The pieces
  to build a page from are there too: `.part` (a section), `.two` (a heading on the left, what
  belongs to it on the right), `.rows` (a list with hairlines), `.links`, `.btn` and `.prose`.

What a page opens with:

| What | Where |
|---|---|
| Which water, and who swims in it | `src/lib/scenes.ts` for the site's own pages and the help topics, `packStyle` in `src/lib/tanks.ts` for a pack, `tank` in a blog post's frontmatter |
| The colours of each water | `src/lib/water.ts`. The words on it need at least 4.5:1 against it, all the way down |
| What grows at the sides | `src/lib/beds.ts` |
| The home page's sea and phone | `Hero.astro`, `Phone.astro` and `src/scripts/hero.js`. The two reefs are pictures (`src/assets/sea/`), and `growing` in `Hero.astro` lists the plants in them, so that the tank on the phone has the same ones in the same places. Change one and the other has to follow |

Easy to break:

- **Headlines in other languages.** A headline is set only as large as its longest word allows,
  so that a German or Russian one doesn't run off a phone. Give every `h1` its
  `style={fitWords(title)}` (`src/lib/fit.ts`), and look at a new page in German and Russian
  at 320 pixels wide.
- **The home page without its scrolling.** For visitors who asked for less movement, without
  JavaScript, and in the very tall window a search engine reads pages in, the sea and the phone
  simply follow each other. Keep all of its words in the HTML and visible there.
- **The weight of the pictures.** Give a fish or a prop its size with `drawn()`
  (`src/lib/pictures.ts`), so that no more is fetched than is shown. `tank.js` fetches the
  animals of a scene only as it nears the screen.

### Checking the pages

```sh
npm run build && npm run preview &
node tools/shots.mjs tools/shots.plan.json      # screenshots + any JavaScript errors
npm run check:i18n                              # the translations against the English
node tools/check-i18n.mjs --dist                # the built site: hreflang, canonical, sitemap, links
npm run og                                      # re-draw public/og/*.png, one card per language
```

`tools/shots.mjs` drives the Google Chrome on this Mac headless, with no dependencies.

## Publishing

The site publishes itself from GitHub: `.github/workflows/deploy.yml` builds on every push to
`main` and deploys to GitHub Pages. Nothing is hosted anywhere else and nothing costs money.

First time only:

1. Create the GitHub organisation **companionswidgetpets** (free) and in it a public repository
   named exactly **companionswidgetpets.github.io**.
2. Push this folder to it (`git remote add origin git@github.com:companionswidgetpets/companionswidgetpets.github.io.git`,
   `git push -u origin main`).
3. In the repository: **Settings › Pages › Build and deployment › Source: GitHub Actions**.
4. Wait for the Actions run to finish; the site is live at <https://companionswidgetpets.github.io>.

Afterwards, every push to `main` republishes within a couple of minutes.

## Search and AI

- `robots.txt` welcomes every search and AI crawler by name; `llms.txt` summarises the site.
- Every page has a canonical URL, Open Graph and Twitter tags, and JSON-LD: `WebSite`,
  `Person` (developer) and, on the home page, `SoftwareApplication`; `FAQPage` on help pages,
  `BlogPosting` on blog posts (and `Blog` on the blog's page), `TechArticle` on release notes,
  `BreadcrumbList` everywhere, `ItemList` on packs. The blog has an RSS feed in each language
  (`/blog/rss.xml`, `/ja/blog/rss.xml`), linked from its pages' `<head>`.
- Every page names itself and its translations with `hreflang` links (and `x-default`, the
  English page), in its `<head>` and again in the sitemap, so a search engine shows each reader
  the page in their own language. Each language's pages have their own `<html lang>`, title,
  description, `og:locale`, social card and structured data, and link only to pages in the same
  language; the language menu in the footer is the one place that crosses over.
- The sitemap is at `/sitemap-index.xml`, and the same pages are listed again, one address
  per line, at `/sitemap.txt`. Search Console often reports "Couldn't fetch" for an XML
  sitemap on GitHub Pages even though the file is fine
  ([discussion](https://github.com/orgs/community/discussions/199426)); if it does, submit
  `sitemap.txt` there as well. Submit the site once to
  [Google Search Console](https://search.google.com/search-console) and
  [Bing Webmaster Tools](https://www.bing.com/webmasters) (Bing feeds ChatGPT and Copilot).
  Search Console shows which Google searches lead here. To prove the site is yours, add it
  there as a **URL prefix** property, choose the **HTML tag** method, and put the tag's
  `content` value in `googleSiteVerification` in `src/data/app.json`; push, wait for the
  site to republish, then press Verify.
- The home page's `<head>` carries the Smart App Banner (`apple-itunes-app`), so Safari on
  iPhone offers the app.

## Visitor statistics

The site can count its visitors with Google Analytics 4: how many there are, where they
come from and which links and buttons they press. It is off until `googleAnalyticsId` in
`src/data/app.json` is filled in, and until then no page carries any of it.

To turn it on:

1. At <https://analytics.google.com> create an account and a property, then a **Web** data
   stream for `https://companionswidgetpets.github.io`. Leave Enhanced measurement on.
2. Copy the stream's **Measurement ID** (`G-XXXXXXXXXX`) into `googleAnalyticsId` and push.
3. Open the live site and look at **Reports › Realtime** in Google Analytics: the visit
   should be there within a minute.
4. Once `app_store_click` is listed under **Admin › Data display › Events** (up to a day
   after the first one), mark it as a key event, so that presses of the App Store buttons
   are counted as what the site is for.

Where the answers are in Google Analytics:

| Question | Where |
|---|---|
| How many people visit, and which pages | Reports › Engagement › Pages and screens |
| Which countries and cities | Reports › User attributes › Demographic details |
| Which sites and searches send them | Reports › Acquisition › Traffic acquisition |
| How often each kind of button is pressed | Reports › Engagement › Events |
| Which button, and where on the page | Explore › Free form, with rows *Event name*, *Link text* and *Content type* and the value *Event count* |

`src/scripts/analytics.js` sends three events of its own, for every link, button and
question on the site, so new ones are counted without being marked up:

| Event | Sent for |
|---|---|
| `app_store_click` | a link to the App Store |
| `email_click` | an email link |
| `button_click` | every other link and button, and a question being opened |

Each carries *Link text* (the button's label), *Link URL* (where it leads; not for email) and
*Content type* (the part of the page: `top bar`, `hero`, `footer`, a section by its id, such as
`fish`, `questions` or `shore`, or `page`). Page views, and Google's own `click` for links that leave
the site, come from Enhanced measurement. Safari's Smart App Banner is the browser's own, so
taps on it cannot be counted.

Who is counted:

- Google Analytics sets cookies, so visitors whose browser is in a European time zone (the
  EEA, the United Kingdom and Switzerland) are asked first, in a bar at the foot of the
  window, and nothing is loaded from Google unless they allow it. Visitors elsewhere are
  counted without being asked.
- A browser that sends Global Privacy Control or Do Not Track is neither counted nor asked.
- Anyone can change their mind with the switch under "This website" on the privacy page.
  That section describes all this, and writes itself according to whether
  `googleAnalyticsId` is set; revise `websiteUpdated` in `privacy.astro` if its words change.
- Crawlers and automated browsers (`tools/shots.mjs` among them) are never counted. Nor is a
  local preview: on `localhost` nothing is fetched from Google, and what would have been sent
  is printed to the browser's console at its Verbose level. To see the bar there, set a
  European location in Chrome's DevTools (More tools › Sensors).

## Still to do

- Nothing uses these any more since the redesign of December 2026, and they can be deleted:
  `BlogCard`, `BlogCover`, `BlogCta`, `SizesDemo` and `StyleRow` in `src/components/` (with
  `demoFish` in `src/lib/tanks.ts` and `pageTint` in `src/lib/site.ts`), `src/scripts/glass.js`,
  `src/styles/glass.css`, `src/vendor/`, and in `src/assets/` the folders `app-icons/`, `glass/`,
  `watch/` and `widget/`, `icon/get_app.svg` and `phone/home-minimal.png`. `redesign/` holds the
  sketches of the three designs that were considered.
- Prices are described but not quoted; add them once the words "from $…" are wanted.
- Versions 5.3 to 5.6 and 5.8 have no release note yet, and most older notes are in English and
  German only. The texts are in App Store Connect and in the app repo's `AppStore/release_notes/`.
- App Store links carry no campaign token. Add `?pt=<provider>&ct=website&mt=8` to
  `appStoreUrl` in `src/data/app.json` to see the site's installs in App Analytics.
- The app also speaks Arabic, Italian, Thai and Vietnamese, which the site does not yet (Arabic
  needs the layout mirrored right to left).
- In App Store Connect, each language's Marketing URL, Support URL and Privacy Policy URL can
  point at that language's pages (`/ja/`, `/ja/support/`, `/ja/privacy/`), so someone coming
  from the Japanese App Store lands on the Japanese site.
- Search engines other than Google and Bing matter in three of the languages: register the
  site with [Naver Search Advisor](https://searchadvisor.naver.com) (Korean),
  [Yandex Webmaster](https://webmaster.yandex.com) (Russian) and, if mainland China matters,
  [Baidu](https://ziyuan.baidu.com), each of which takes the same sitemap.
- The App Store screenshots in the press kit are the English ones in every language.
- An RSS feed for What's new, and the promo video on the home page.

## Licences and credits

Titles are set in SF Pro at the promo films' custom width and weight, reached as the system
font (see "Titles" in `src/styles/global.css`), so they appear on Apple devices only. SF Pro
may not be served as a web font under Apple's licence, so elsewhere Plus Jakarta Sans stands in,
used under the SIL Open Font License (`public/fonts/PlusJakartaSans-OFL.txt`).
The App Store badge is Apple's, used as Apple's guidelines allow, to link to the app. The
phone bezel and Home Screen pictures are the ones made for the promo film.
