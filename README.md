# fairshare

A planner for student group projects: see who's doing what, what's stuck and what's due.

**Live demo:** https://adamchtara.github.io/fairshare/

## Features
- Accounts with email and password, plus password reset
- Groups you join with a code or invite link
- Owner controls: edit the group, remove members, replace the code
- Tasks with owners, due dates, checklists and comments
- Personal to-do list and deadline warnings
- Color-coded calendar with meeting notes and a meeting time finder
- Shared file links with type detection
- Activity history, undo and "since you were away"
- English and French, desktop and phone layouts

## Built with
HTML, CSS, JavaScript and Supabase (PostgreSQL and authentication).

## Run it
1. Create a Supabase project.
2. In the SQL Editor, run `schema.sql`, `auth.sql`, then `owner.sql`, once each and in that order.
3. Put your project URL and publishable key in `config.js`. Never use the secret key.
4. Open the folder in VS Code and start Live Server.
5. In Supabase, add your local and live addresses to the allowed redirect URLs.

## Project structure
- `index.html`: the page
- `style.css`: the design
- `js/`: the app, split by topic (load order is set in `index.html`)
- `*.sql`: tables and access rules

## Known limits
- Phone sign-up needs an SMS provider.
- Browser alerts only work while the site is open.
- Files are shared as links, not uploaded.

## Next steps
- Drag-and-drop task board
- File uploads
- Code cleanup: merge functions that are overridden in later files