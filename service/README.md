# Saving service

worker.js runs on Cloudflare Workers with a D1 database. It creates its own tables. Use an account that holds nothing else.

## Setup in the Cloudflare dashboard

1. Under Workers & Pages, create a Worker from the Hello World starter and deploy it.
2. Under D1 SQL database, create a database.
3. In the Worker's Bindings, add a D1 database binding named `DB` for that database.
4. In the Worker's settings, add a secret named `KEYS`: `william:KEY test:KEY view:KEY`, each KEY a different random string of 32 letters and digits.
5. Edit the Worker's code, replace all of it with worker.js and deploy.

The Worker's address then says Ready, or names what is missing.

- Private link for a device: `https://joejoesgit.github.io/do-you-know/#save=NAME.workers.dev/KEY`, with the key of the player. Use `test` for trying things out, so it never mixes with real progress.
- Pages for a Google Sheet: `=IMPORTDATA("https://NAME.workers.dev/view/VIEWKEY/william/days.csv")`. The others are summary, movies, activities, questions, reports and requests. Each request has a link that takes it off his list.
- The same numbers as a phone page, read fresh on every opening: `https://NAME.workers.dev/view/VIEWKEY/william/now.html`
- Full backup: `https://NAME.workers.dev/view/VIEWKEY/william/backup.json`
- To cancel a link, change its key in `KEYS`. Every device of that player then needs the new link.

## What is collected

Stars and personal bests, how often each question came up and how it went, wrong answers picked, rounds started, questions reported as wrong, favorites, movies asked for, and per day: minutes on screen, times opened, questions finished and failed saves. Minutes stop counting three minutes after the last touch.

It stores a random ID per device. No name, email, location or time of day is sent, except the time of the latest save and of changes to favorites, reports and requests.
