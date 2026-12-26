# ReFound

**A searchable library of 312 failed startups: what they built, why they died, and the opportunity each one left behind.** It's for people looking for a startup idea who would rather learn from someone else's mistake than repeat it.

![The ReFound home page: a search box and filters above cards for failed startups](docs/home.png)

**Contents:** [What's inside](#whats-inside) · [Pages](#pages) · [Run it](#run-it-on-your-computer) · [Put it online](#put-it-online) · [Add startups](#add-startups) · [Fact-check](#fact-check) · [How it's built](#how-its-built)

## What's inside

- **312 startups** in **16 industries**, each tagged with one or more of **12 failure reasons**
- **An idea from every failure:** what a founder could try today, and the mistake to avoid
- **Search and filters** by industry, failure reason and decade
- **Sources on every entry**, and 87 entries whose dates were checked against Wikipedia
- **Public submissions** that stay hidden until a moderator approves them

### Every startup has a story

What it did, why it failed, what's left to build, why it might work now, and who later made it work.

![The Humane page: dates, founders, why it failed, the opportunity left behind and who later succeeded](docs/startup.png)

### Or start from the ideas

The same library turned around: the opportunity first, then the startup that left it behind.

![The Ideas page: cards that each describe an opportunity, why now, and the startup it came from](docs/ideas.png)

### See what kills startups

Running out of cash is the most common reason, in 134 of the 312. Click a bar to see every startup behind it.

![Bar charts of failure reasons and industries. Running out of cash is the most common reason](docs/patterns.png)

### Anyone can add one, and a person checks it

| The public form | The moderator's queue |
| --- | --- |
| ![The form for submitting a failed startup](docs/submit.png) | ![The review queue with Approve, Reject and Edit buttons on a made-up submission](docs/review.png) |

*The startup in the queue picture is made up.*

## Pages

| Address | What it shows |
| --- | --- |
| `/` | Search, and filters for industry, failure reason and decade |
| `/ideas` | Every opportunity left behind, with the same filters |
| `/startup/<slug>` | One startup: story, reasons, opportunity, sources and similar startups |
| `/patterns` | How many failed for each reason, and in each industry |
| `/submit` | The public form. Entries go to the review queue |
| `/admin` | The review queue, behind a password. Five wrong passwords lock that IP address out for 15 minutes |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer and any [PostgreSQL](https://www.postgresql.org) database.

```bash
git clone https://github.com/ya5ir-dev/ReFound.git
cd ReFound
npm install
```

Copy `.env.example` to `.env.local` and fill it in:

| Setting | What to put |
| --- | --- |
| `DATABASE_URL` | Your Postgres connection string |
| `ADMIN_PASSWORD` | The moderator password for `/admin` |
| `SESSION_SECRET` | 32 or more random characters. This prints some: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |

Then load the data and start it:

```bash
npm run seed
npm run dev
```

Open http://localhost:3000. You can run `npm run seed` again at any time: it updates the library's own entries instead of duplicating them.

## Put it online

ReFound runs on Vercel with a Neon database:

1. Run `npm i -g vercel`, then `vercel login` and `vercel link` in this folder.
2. In the Vercel dashboard, open **Storage** and add **Neon**. It sets `DATABASE_URL` for you.
3. Add `ADMIN_PASSWORD` and `SESSION_SECRET` under **Project → Settings → Environment Variables**.
4. Run `vercel env pull .env.local`, then `npm run seed` to load the data into Neon.
5. Run `vercel deploy` for a preview, then `vercel deploy --prod`.

## Add startups

Edit `data/startups.json`, run `npm test`, then `npm run seed`. Write summaries in your own words and always link a source.

- `reasons` must be keys from [lib/reasons.ts](lib/reasons.ts), and `industry` must be in the `INDUSTRIES` list in the same file.
- `why_now`, `successors`, `founders` and `investors` are optional. `successors` takes one per line: who later made the idea work.

`npm test` checks every entry: valid fields, known reasons, source links and no duplicates.

## Fact-check

`npm run factcheck` compares each startup's founding and shutdown years with its English Wikipedia page.

- **Match:** the entry is marked as verified and shows "Dates checked against source". Missing founders are filled in.
- **Mismatch:** it goes to `data/factcheck-report.json` for a person to review.

Some mismatches are on purpose. A company can stop operating in one year and be legally dissolved years later.

## How it's built

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and PostgreSQL.

```text
app/       the pages and forms
lib/       database queries, sign-in, validation, reasons and industries
data/      the 312 startups
db/        the database table
scripts/   seed, fact-check and the data tests
docs/      the pictures on this page
```
