# Telugu Suite

Open `index.html` in a browser. Everything is static: no build step, no server needed (a plain double-click works). Opened that way there is no logging in: progress is kept in that browser only.

## Layout

| Folder | Holds | Home-page section |
|---|---|---|
| `reference/` | External Links, Rosetta Stone, Glossary (the Telugu names for the parts of the script, the signs, the sound classes, grammar, and the cases, with a search box), Signs & Conjuncts, Sound Charts, Bookish Telugu (the letters out of use, which no game practices, and Sanskrit loanwords), Cases & Declension (the eight cases, with English examples) | Reference |
| `training/` | Review (replay of missed items), Lookalike Builder, Lookalikes, Telugu Keyboard (the workbench for the on-screen keyboard) | Training |
| `alphabet/` | Phonemes, Diacritics, Conjuncts, Words | Alphabet |
| `grammar/` | Cases (a game: sort the words of simple sentences into the eight cases), Pronouns (a game: place each pronoun in the table), and the placeholders for declension, sentence, nouns, … | Grammar |
| `vocabulary/` | Greetings, numbers, home, … | Vocabulary |
| `advanced-grammar/` | Expressions, commands, tenses, … | Advanced Grammar |

At the top level: `index.html` (the tile launcher, with the Profile button and the Settings menu at its top right), `profile.html` (each practice game's sessions over time, and a Danger Zone with "Reset statistics"), `lesson-template.html`, and the shared files:

| File | What it is |
|---|---|
| `settings.js` | App-wide choices, remembered in this browser, chosen in the home page's Settings menu (☰): how sounds are written, IPA (`/k/`) or ISO 15919 (`ka`); and "Keyboard shows syllables" (on by default), whether keys of Telugu letters show what they make with what came before (`కా`, `క్శ`; also a checkbox on the Telugu Keyboard page); and what the games' "Group keyboard phonetically", "Highlight correct answer", and "Missed guesses reappear" boxes start at (each game can still change its own). Loaded first on every page. Each change is stamped with its time, so a later choice made on another device wins when the two are synced. |
| `units.js` | The one list of sections and tiles. The home page, Review, and the "Coming soon" pages all read it. |
| `telugu-data.js`, `lookalikes-data.js` | Letters, signs, digits, clusters, and lookalike groups, each sound in both IPA and ISO; `notation` (which of the two to show), `read()` (the sound of any Telugu character), and `syllables()` (a whole word split into its characters, each with the sounds it spells); the CSV reader the Lookalikes game and the Lookalike Builder share. |
| `progress.js` | Missed items and every session a game finished (this browser only; Lookalikes, a training tool with no chart, keeps none). The sessions are what the Profile page charts; "Reset statistics" there erases both. A missed character is stored as the character, so Review can show it in either notation. Two copies of the store (this browser's and an account's) can be merged without losing anything: each change carries its time, and what Review cleared or "Reset statistics" erased stays erased ("SYNCING" at the top of the file). |
| `sync.js` | Logging in, and keeping progress and settings the same on every device. Runs on the home page only, and only when the app comes from the website: it keeps this browser's copy and the account's in step (merging them, so nothing is lost), and the home page shows who is logged in, with Log In / Log Out, at its top right. The accounts are kept by PocketBase on the same site, at `/api/` (`pocketbase/` at the top of the website repo). |
| `vendor/` | Other people's code, each file with its version in its name and its license beside it: the PocketBase client (`pocketbase-0.29.0.umd.js`), which `sync.js` uses. |
| `game-core.js`, `game-menu.js` | The round every game plays (deck, counters, the complete screen with its Home and Play Again buttons), and the keyboard option ("Group keyboard phonetically", which also shows each card's group) plus the ⋮ menu of a game that has one. |
| `game-setup.js` | The popup a game opens before a session. It holds every option the game has (direction, number of rounds, the mistake that is game over, and its checkboxes, among them whether missed guesses reappear, grouped under small headings where a game has many), so a game that uses it has no ⋮ menu. Used by Phonemes, Diacritics, Conjuncts, Words, Cases, and Pronouns; Lookalikes keeps its ⋮ menu. |
| `telugu-keyboard.js`, `telugu-keyboard.css` | The on-screen Telugu keyboard, laid out and behaving like Gboard's: after a consonant the vowel keys type its vowel sign and show the syllable it makes (కి); a long press on a consonant offers it joined to the consonant before (క్శ), and its common conjuncts (from `telugu-data.js`). For pages where the learner types Telugu; tried out on Training → Telugu Keyboard. The stylesheet layers on `game.css`. Its `board()` lays out the games' answer keys the same way (each key where its letter sits; ఞ, క్ష and the like behind ౧౨౩), or in groups by sound with "Group keyboard phonetically". |
| `lesson-shell.js` | The frame for lesson pages and the "Coming soon" placeholders. |
| `base.css` | Fonts, reset, and color tokens. Defined here only. |
| `fonts/` | The font files `base.css` loads (Inter, Noto Sans, Noto Sans Telugu, and the Lookalike Builder's two extra Telugu faces), each with its license. No font comes from another site. They are built by `tools/build-telugu-fonts.sh` at the top of the website repo; a rebuilt font gets a new file name. |
| `home.css`, `game.css`, `shell.css`, `reference.css` | One stylesheet per kind of page: home (and the External Links page, which is laid out as tiles), games, lessons/placeholders/Review, and the Reference pages (on top of `game.css`). |

## Conventions

- Pages are named `NN_name.html`, numbered in the order their tiles appear on the home page.
- A page in a section folder links the top-level files as `../…` (for example `../game.css`). Data that belongs to one page sits next to it (`reference/rosetta-data.js`, `reference/glossary-data.js`: the Glossary's terms, `reference/signs-conjuncts-data.js`, `reference/sound-charts-data.js`, `alphabet/words-data.js`: the Words game's 250 words and their meanings; `grammar/cases-data.js`: the Cases game's sentences, each word to sort marked with its case; `grammar/pronouns-data.js`: the Pronouns game's table, laid out as in the grammar doc).
- Tile ids in `units.js` never change when a file is renamed, so saved progress is kept.
- A page's title, description, and placeholder text are written once, in its tile in `units.js`.
- To build a lesson: copy `lesson-template.html` over the placeholder in its folder (and put `../` in front of its six links), then delete the `soon` block from its tile in `units.js`.
- To build a game: start from `alphabet/01_phonemes.html`. `GameCore.create({ id, pool, render, … })` runs the round; the page draws its card and keyboard and calls `game.judge(right, …)`. All seven games are built this way (Cases and Pronouns have no keyboard: the eight case keys, and the table of cells, are what the player taps). Words lets the player pick every sound of a word, and take picks back with ⌫, before anything is judged: the pick that fills the last box checks the whole word with one `game.judge()`. (`game.step(right, …)` remains for a card that should judge several answers one by one; no game uses it now.)
- A page never prints `.ipa` or `.iso` itself, or adds slashes. It asks `TeluguData.notation`: `notation.wrap(notation.letter(l))` gives `/k/` or `ka`, whichever the reader chose. Answers are still compared by `ipa`, which is each letter's key whatever is on screen. Rosetta Stone is the exception: it always shows both.
- A page only gets a `<style>` block for layout that is its own. Colors and fonts are never set in a page.
