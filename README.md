# William, Do You Know?!

[Play on GitHub Pages](https://joejoesgit.github.io/do-you-know/)

Open game.html directly to play the current game locally. No accounts or API keys required. Saving online is optional and described below.

## What the website shows

GitHub Pages publishes the main branch, minus the files listed in _config.yml. The address opens index.html and open.js, which choose between two games:

- Without the private link: base.html, base.css and base/, the game as it was just before real pictures were added. Leave these alone.
- On a device that opened the private link once: locked/game, the whole current game in one encrypted file.

So a change to the current game reaches the website only after this:

1. Edit the game files as usual and test with game.html. List any new .js or .css file in _config.yml.
2. Run `python tools/lock_game.py` on the family computer (needs `pip install cryptography`).
3. Commit locked/game together with the change.

An open tab looks for a newer locked/game when it comes back on screen, at most every ten minutes, and starts it from the home page, never during a round. old-pages.js does the same for copies from before the lock.

Previous steps back through the current round and restores the original answer choices. Skip and Next follow that same path forward. A skipped question can still earn a star. Replaying an already credited turn cannot add to the score or trophies. Starting a new round clears this navigation history.

The phone's Back button returns to the screen before and leaves the game only from the home page. The questions of a round count as one screen. A new menu must give page() a name and a function that draws it again; show.js explains.

After a guess or reveal, use Check this answer → I think it’s wrong. Settings → Questions to check lets you review, share or copy the list. Reports are stored locally and included in backups. Nothing is submitted to GitHub. On a device connected for online saving they are also sent to the family's own service. Search YouTube opens results in a new tab with movie-specific search terms. Only the search terms go to YouTube, not the review list.

The root game uses the same save as the two former previews. Their links redirect here. The first build is archived in classic/.

## Adding movies and questions

Edit movies.js in UTF-8. Each line inside a studio block is a film. Use this format, with no spaces around the separators.

```
Film title|🎬|Role:Actor/Role 2:Actor 2/Role 3:Actor 3/Role 4:Actor 4|Where is the show?Theater/Park/School/Beach|"Welcome to the show! Role/Role 2/Role 3/Role 4
```

- A cast produces questions in both directions. Use four or more unique roles with distinct English actors. Leave the cast blank for silent films.
- Add as many question fields as needed, separated by a vertical bar. The correct answer comes first. The game shuffles the choices.
- For quotes, start with a double quote and end the line of dialogue with punctuation followed by a space and the speaker. Use short, unambiguous lines.
- Check the exact version of the movie. Keep existing titles stable because they identify progress. Test locally before pushing.
- Most initial answers were authored from general knowledge. Record checked evidence in sources.js with cite or citeVoice. Use the exact title, question and answer. Prefer credits, official studio materials or a timestamp from the relevant release. Review lists and shared reports show the matching references. A YouTube search is not a citation.
- The game spaces out questions about the same person, using the capitalized names in each question and its answer. A movie with only a cast still feels repetitive, so give each one several questions about the story, places and things too.
- Story questions for existing titles go in stories-1.js and stories-2.js. tools/question-guide.md says how to write and check them.
- bank.js generates questions, show.js handles play and saves, and case.js defines the award goals.
- themes.js lists the theme backgrounds. fx.js maps movies to scenery. library.js groups franchises and pictures.js adds the animal and movie identification rounds.

## Real pictures

This repository and its website are public, so posters, characters and film stills never go into it. The readable ones stay in the git-ignored pictures/ folder on the family computer. The website gets encrypted copies in locked/.

- Run `python tools/get_pictures.py` to look up and download everything the quiz needs into pictures/. Posters come from Wikipedia. Characters and stills come from the fan wikis. Run it again after adding movies; it skips what it already has.
- Open game.html from the folder and the game uses the pictures folder directly.
- Run `python tools/lock_pictures.py` (needs `pip install cryptography`) to encrypt them into locked/, then commit locked/. It also writes pictures/private-link.txt. Open that link once on William's device and the pictures load from the website from then on. Keep the link out of the repository, issues and public messages, since it holds the key.
- pictures/report.txt lists what was not found and which matches to double check.
- To correct a picture, save one as `pictures/mine/Movie - Character.jpg`, or `pictures/mine/Movie.jpg` for a poster, and run the script again. Leave out characters that Windows does not allow, such as colons.
- tools/picture-sources.json holds the lookups. Under characters, map a title and character to `wiki:Page name` or an image address, to `wiki:File:Name.jpg` or `yt:video/frame` for one exact picture, to `=Other movie|Character` to share a picture, or to `-` for none. Under posters, map a title to `wiki:Page name`. Under stills, list exact pictures for a title. skipStills lists fingerprints of stills that were wrong.

real.js uses the pictures and adds the Who Is This and Name That Scene rounds. Without pictures the game looks as it did before.

## Saving online

sync.js sends progress and feedback to a small Cloudflare service, service/worker.js, but only on devices that opened a private link once. Everyone else plays exactly as before and nothing leaves their device. service/README.md covers setup and what is collected. Keep the service address, keys and links out of this repository.

- The game always saves on the device first. If the service cannot be reached, play goes on and the rest is sent later.
- Each device keeps its own share of the stars, and the total is the sum. save.others holds the share from other devices.
- A private link looks like `#save=address/key`. It can carry the pictures too: `#pictures=key&save=address/key`.
- To count something new, call track(kind, id) and add a page or column in service/worker.js.

## Keeping progress

Stars and medals live in the current browser on this site. Private browsing, clearing data or changing browsers can lose progress. Use My trophies → Save a copy and keep the JSON file somewhere safe. On another device use Settings → Load a copy. This keeps the higher value of each counter to avoid double counting. Loading a copy does not synchronize devices. Do not commit save files.

Settings → Choose pictures starts an optional picture round. Select a batch of your own pictures with character names matching the cast list. Matching ignores punctuation, case and spaces. Pictures stay in the current tab and are not uploaded.

The bundled Lilita One and Russo One fonts are distributed under the SIL Open Font License in OFL.txt and Russo-LICENSE.txt.
