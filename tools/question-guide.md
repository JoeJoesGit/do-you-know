# Writing story questions

The player is a child who loves these movies and notices wrong answers. Most titles only ask who a character is and who voices them. Give each title at least six questions about anything else, counting the ones it already has.

**Files.** stories-1.js holds titles from movies.js and stories-2.js holds titles from collection.js. One writer per file. The format is at the top of stories.js. Never edit or remove an existing question: its movie and wording identify saved progress. Do not add cast members.

**Good questions**
- Ask about what happens, places, objects, jobs, animals, names of things, what someone wants, and how a problem is solved. Mix these within a title. At most two "What kind of animal is" questions per title.
- Cover different characters and parts of the story. No two questions in a title share an answer, and no question gives away another.
- Someone who watched the movie a few times could answer it. No release dates, box office, crew or behind-the-scenes facts.
- Wording is short and plain. Set it in the movie, without "in the film" or "according to".
- Four answers, right one first, all of the same kind and about the same length. Wrong answers are believable and clearly wrong. Avoid a wrong answer that is also partly true.
- Nothing sad or scary for its own sake, such as deaths, and nothing adult. For films made for grown-ups, keep to harmless facts.
- Think of the whole scene. A wrong answer that is also there makes the question unfair.
- Ask about what happens in the right order. Do not squeeze several events into one cause.
- Existing questions count too, for the animal limit, repeated answers and giveaways. The checker misses paraphrases, so read them.
- Use names a child hears in the movie, not ones found only in reference books. Say which one when a family has two dads or a sequel changes things.
- Check the exact version named in the title. A sequel, remake or book may differ.

**Sources.** Open a page that states the fact and record that page. The plot section of the Wikipedia article is usually enough. Do not write from memory and attach a link you did not read. If no page you can open confirms a fact, leave the question out. Fewer good questions beat a full set.

**Checking.** Run `node tools/check_questions.js stories-1.js` (or stories-2.js) and fix what it lists, or say why it is fine. Then the other writer reads every question against a source and reports, for each problem, the title, the question, what is wrong and a page that shows it. The file's own writer makes the changes.
