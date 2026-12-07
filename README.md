# Family Luach

A private family calendar and family tree: birthdays, anniversaries and yahrzeits on both the English
and Hebrew calendars, with printable PDFs (including a vector wall calendar for a plotter).

**Site:** https://family-luach-beta.vercel.app/

Hosted on **Vercel** (free plan), with the family data and accounts in a private Redis database
connected through Vercel's Storage tab.

## Family trees and signing in

One site can hold several family trees. Everyone has **one username and password**, and a role in
each tree they can open:

- **Viewer** — sees that tree's calendar, family tree and people, and can export PDFs.
- **Editor** — can also change that tree and manage who can open it.
- **Site owner** (the first editor) — can open and edit every tree, start new trees, and create
  **invite links**. An invite link works once: whoever opens it names their family, becomes the editor
  of a new, empty tree, and adds their own people.

Editors manage access in **Settings → People who can open this tree**: add a new person, give an
existing user access, switch someone between viewer and editor, set passwords, or remove them.
Someone removed from their only tree can no longer sign in. People who belong to more than one tree
switch between them with the menu at the top of the page.

## First-time setup (once)

1. Open the site and click **Set it up (first editor)**.
2. Choose your username and password and the family name. Optionally attach a data file from the
   Claude version (Claude → Settings → **Download data file**).
3. Click **Create the family site**, then add family members in Settings.

## How it works

- `index.html` — the app. It contains only a made-up example family; real data never goes into the
  repository.
- `api/` — small serverless functions: sign-in (`login`, `logout`, `state`), first-time `setup`,
  a tree's `data` (its members read; its editors save), `users` (a tree's editors manage access), and
  `trees` and `invites` (site owner).
- Passwords are stored as scrypt hashes. Sign-in uses a signed, HttpOnly cookie that is re-checked
  against the account list on every request. Ten wrong passwords lock a username for 15 minutes.
- Data lives in the Redis database (`fl:trees`, `fl:tree:<id>`, `fl:users`, `fl:invites`); nothing
  personal is in this repository. `fl:data` holds the single-family data from before trees existed and
  is kept as a backup.

## Portable program (no internet, no sign-in)

`Family Luach.exe` is the app as a small Windows program (about 7 MB): no install, no sign-in and no internet.
Copy it anywhere (a folder, a USB stick) and double-click it.

- It runs on Windows' own browser engine (Microsoft Edge WebView2), which is part of Windows 11 and of
  up-to-date Windows 10. On a computer without it, Windows offers to install it.
- Family trees and settings are kept as files in a **Family Luach data** folder next to the program, so they
  move with it. (If that folder can't be written to, they go in the user's own app-data folder instead.)
- **Settings → Family trees** starts a new tree, opens or deletes one, and imports a tree file as a new tree.
- **Settings → Export & import** saves the open tree as a file, or replaces it with a file. The files are the
  same as the website's backup files, so a tree can move between the website and the program.
- Exports and PDFs are saved with a Save window. The PDF libraries and fonts are inside the program
  (see `tools/vendor/README.txt` for their licences).
- The program isn't code-signed, so the first time Windows may say "Windows protected your PC":
  press **More info → Run anyway**. Email services block `.exe` attachments, so share it as a download link.

To build it: `node tools/build.js` (writes the program's page, `desktop/resources/index.html`), then
`cd desktop && npm install && npm run dist` → `desktop/dist/Family Luach.exe`. It is built with Neutralino
(neutralino.js.org).

## Changing the app

- Source: `src/app.html` (the same code also runs as the Claude artifact).
- Rebuild the page: `node tools/build.js` → commit → push. Vercel redeploys automatically.
- Test locally without Vercel: `node tools/dev-server.js`, then open http://localhost:5393
  (an in-memory database; nothing is saved when it stops).
