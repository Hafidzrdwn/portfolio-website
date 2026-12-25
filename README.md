# Portfolio of Hafidz Ridwan Cahya

The source of [hafidzrdwn.dev](https://hafidzrdwn.dev), the personal site of a full-stack web developer from Surabaya, Indonesia. It is a static site in English and Indonesian, with a small database behind its statistics and anonymous messages.

![Preview of the site](public/og.jpg)

## Contents

- [Pages](#pages)
- [Built with](#built-with)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Database](#database)
- [Security](#security)
- [Deployment](#deployment)

## Pages

Every public page exists twice, in English at the root and in Indonesian under `/id`.

| Path | What it is |
| --- | --- |
| `/` | Hero, tech stack, about, experience, projects, GitHub activity and contact |
| `/playground` | Smaller projects, shown as a desktop with windows, a dock and a terminal, or as a phone on small screens |
| `/analytics` | Visitor statistics that anyone can read |
| `/messages` | A form for anonymous messages, and the ones chosen to be shown |
| `/resources` | Setups, skills and notes to take along, each with a page of its own |
| `/inbox` | Where the owner answers those messages and writes the resources, after a login |

## Built with

| Tool | Used for |
| --- | --- |
| [Astro](https://astro.build) | Pages, layouts and every static component |
| [Vue](https://vuejs.org) | The parts that hold state, loaded as islands |
| [Tailwind CSS v4](https://tailwindcss.com) | Styling, configured in CSS |
| [Supabase](https://supabase.com) | Database and the login of the inbox, called with plain `fetch` |
| [Cloudflare Pages](https://pages.cloudflare.com) | Hosting, and the functions for GitHub activity, images and resources |
| [Cloudinary](https://cloudinary.com) | Storage of the images in messages, replies and resources |
| [ProseMirror](https://prosemirror.net) | The text editor for messages, replies and resources |

## Getting started

Requires Node.js 22.23.4 or newer.

```sh
git clone https://github.com/Hafidzrdwn/portfolio-website.git
cd portfolio-website
npm install
cp .env.example .env
npm run dev
```

The site opens at `http://localhost:4321`.

### Environment variables

| Name | Value |
| --- | --- |
| `PUBLIC_SUPABASE_URL` | Address of the Supabase project |
| `PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The publishable key, which is meant to be public |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Only for the functions, set as secrets in Cloudflare Pages and never in the repository |
| `PUSH_KEY` | Only for the functions, a secret as well. An ECDSA P-256 key, the parts `x`, `y` and `d` of its JWK joined by dots |

The two `PUBLIC_` values can stay empty. The site then runs without visitor counts, statistics and messages. The secret key of Supabase is never needed and does not belong in this project.

Once they are filled in, a message sent from the dev server lands in the real database. Visits are only counted on the real domain.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server |
| `npm run check` | Checks the types of every file |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the finished build |
| `npm run activity` | Saves a fresh copy of the GitHub activity in `src/data/activity.json` |
| `npm run blend` | Redraws the soft edges between sections after a colour change |

## Project structure

```text
functions/            Cloudflare functions for the GitHub activity, images, resources, usage and sitemap
public/               Files served as they are: CV, icons, share image, response headers
scripts/              Content security policy and the two helper scripts
supabase/migrations/  The database, one file per change
src/
  assets/             Images that the build optimises
  components/
    pages/            One component per page, shared by both languages
    sections/         The sections of the home page, one folder each
    site/             Navigation, footer, metadata, language and theme controls
    ui/               Small pieces used in several places
    analytics/        Islands of /analytics
    images/           Picking, cropping and showing images
    inbox/            Islands of /inbox
    lab/              Islands of /playground
    messages/         Islands of /messages
    resource-admin/   Islands of /inbox/resources
    resources/        Islands of /resources
    rich-text/        The text editor and the formatted text
  data/               Content without a language: projects, roles, links
  i18n/               Every text, in English and Indonesian
  icons/              Logos of the tech stack
  layouts/            The HTML document around each page
  lib/                Logic without markup, grouped like the components
    supabase.ts       The only place that talks to the database
  pages/              Routes, sitemap, robots.txt and llms.txt
  styles/             Design tokens, base styles, utilities and motion
```

Conventions:

- Files in the same folder import each other with `./`, everything else goes through `@/`, which stands for `src/`.
- A component starts with the name of its feature, so `HeroAvatar.astro` belongs to the hero.
- `global.css` only collects the other stylesheets. Colours, fonts and sizes are in `tokens.css`.

## How it works

**Languages.** Both dictionaries in `src/i18n` have the same type, so a missing translation fails `npm run check`.

**Content.** Texts are in `src/i18n`, lists in `src/data` and images in `src/assets`. Counts such as projects per category or years of experience are derived from that data.

**JavaScript.** Pages are static HTML. Vue loads only for the parts that need it, and most of them wait until they are close to the screen.

**GitHub activity.** The build contains a saved copy. In production, `/api/activity` adds current data for the last two years, which Cloudflare caches for an hour. The page only takes it when it is newer than the build.

**Resources.** The build contains one empty page per language. A Cloudflare function fills in the note that the address asks for, so a new note needs no deployment and its link has a preview. The database is asked once a minute at most, and the last copy stays online while it is away.

**Images.** The browser crops and shrinks an image, and sends it together with the text. A Cloudflare function checks it, stores it in Cloudinary and serves it from the site's own domain. Without the Cloudinary secrets the rest of the site still works.

**Inbox as an app.** `/inbox` can be installed on a phone. `public/inbox` holds its manifest, icons and service worker, which only shows an offline page and notifications and never stores a message. After a new message the database calls `/api/push` with a ticket that works once, and the function wakes the devices of the owner. The push has no content.

**Replies for the sender.** Sending a message gives the browser a secret receipt, and the database keeps only its hash. With it `/messages` shows the reply for 90 days, in the same browser or through a secret link that carries the receipt behind the `#`. A sender can also ask for one notification, shown by the service worker in `public/messages`.

**Motion.** Animations follow the reduced motion setting of the visitor.

## Database

The files in `supabase/migrations` create everything the site needs. Run them in the order of their names, in the SQL editor or with the Supabase CLI.

- All tables are in a private schema with row level security on and no direct access. The browser can only call a few functions.
- Statistics are stored as totals per day. There is no list of visits. To count a person once a day, the address is mixed with a random value that is replaced every day.
- A message is stored without a name or address. Its time is kept to the minute.

To use the inbox with your own project, turn on GitHub login in Supabase Auth and replace the GitHub account number in `private.check_owner()` with yours. For notifications, also replace the address of the site in `private.call_site()`.

## Security

- Each build writes a content security policy that allows only the inline scripts it contains. `public/_headers` adds the remaining headers.
- The database accepts 120 requests a minute from one address.
- Messages are limited to 5 a day per person and 200 a day in total. Links are refused. A message can carry one image, 3 a day per person and 20 a day for all visitors.
- A sender can read only the messages whose receipt they hold. The notification address of a sender is stored until the reply, and only addresses of known push services are accepted.
- The inbox opens for one GitHub account. The database checks this on every request, not the page.
- Formatted text is stored as data, never as HTML. In messages and replies the editor and the database only let bold, italic and lists through. A reply can point to one resource, stored by its id. Resources, written by the owner alone, can also have links, subheadings, code and images.
- A resource is a draft, open to anyone with its link, or public. Its hearts and reads are public and count a person once a day. The link ends in ten random characters, and only public ones are listed or shown to search engines.
- Images are limited to 1.5 MB, 30 a day and 500 in total. Each upload needs a ticket that works once, and stored images open only through signed addresses. A visitor never gets the address of an image. Images of visitors are deleted after 30 days unless the message is shown or saved.
- Only the publishable key reaches the browser. `.env` is ignored by Git.

## Deployment

The site runs on the free plan of Cloudflare Pages. Every push to `main` is built and published.

1. Create a Pages project from the repository, with `npm run build` as the build command and `dist` as the output directory.
2. Add the two environment variables before the first build, because their values end up in the pages.
3. Set `site` in `astro.config.mjs` to your domain. The sitemap, share links and visit counter depend on it.
