# William, Do You Know?!

[Play on GitHub Pages](https://joejoesgit.github.io/do-you-know/)

Open index.html directly to play locally. No build, services, accounts or API keys required. GitHub Pages publishes the main branch from the repository root.

Previous steps back through the current round and restores the original answer choices. Skip and Next follow that same path forward. A skipped question can still earn a star. Replaying an already credited turn cannot add to the score or trophies. Starting a new round clears this navigation history.

After a guess or reveal, use Check this answer → I think it’s wrong. Settings → Questions to check lets you review, share or copy the list. Reports are stored locally and included in backups. Nothing is submitted to GitHub. Search YouTube opens results in a new tab with movie-specific search terms. Only the search terms go to YouTube, not the review list.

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
- bank.js generates questions, show.js handles play and saves, and case.js defines the award goals.
- themes.js lists the theme backgrounds. fx.js maps movies to scenery. library.js groups franchises and pictures.js adds the animal and movie identification rounds.

## Keeping progress

Stars and medals live in the current browser on this site. Private browsing, clearing data or changing browsers can lose progress. Use My trophies → Save a copy and keep the JSON file somewhere safe. On another device use Settings → Load a copy. This keeps the higher value of each counter to avoid double counting. It does not synchronize devices. Do not commit save files.

Settings → Choose pictures starts an optional picture round. Select a batch of your own pictures with character names matching the cast list. Matching ignores punctuation, case and spaces. Pictures stay in the current tab and are not uploaded.

The bundled Lilita One and Russo One fonts are distributed under the SIL Open Font License in OFL.txt and Russo-LICENSE.txt.
