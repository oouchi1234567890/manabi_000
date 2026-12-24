# manabi_000

[日本語](README.md) | **English**

manabi_000 is a standalone study app that keeps the matrix display from the existing `matrix-learning` project and adds active recall and spaced repetition.

## Live site

**▶ [Open manabi_000](https://oouchi1234567890.github.io/manabi_000/)**

The app is published with GitHub Pages. No installation is required. You can use it in a browser on a computer or a phone.

- Look at a term, recall the meaning, then reveal a hint and the definition before rating yourself with options such as “Got it”.
- The next review date is set from your rating, so cards come back when you are about to forget them.
- Use `EN` in the top-right to switch the interface, questions, and answers to English. Use `JA` to switch back to Japanese.
- Study history and the language setting stay in the browser you use (`localStorage`). They are not sent to a server, and they are not shared with other devices or browsers.
- After a push to the `main` branch, the live site updates in about 1–2 minutes.

## Project information

- Project name: manabi_000
- Japanese name: まなび
- Git repository name: `manabi_000`
- Keep the existing `matrix-learning` project in a separate folder and do not change it

## Current status

The active-learning MVP is implemented.

- 780 Japanese study cards, with matching English questions and answers
- Focused study that hides the definition (hint, then definition)
- Three ratings: “Again”, “Got it”, and “Nailed it”
- Spaced repetition (10 minutes, 1 day, 3 days, 7 days, 14 days)
- Study history saved in the browser
- Resume from the previous session
- Japanese / English language switch
- Filters by category, status, search, and card count
- Favorites and weak-card review
- Reviews today, mastery, cards due, and study streak
- Matrix-style relax mode

- [Design notes](docs/DESIGN.en.md) ([日本語](docs/DESIGN.md))
- [Resume notes](docs/RESUME.en.md) ([日本語](docs/RESUME.md))

## Run locally

```powershell
cd manabi_000
npm start
```

Open `http://127.0.0.1:4173` in a browser. To stop the server, press `Ctrl+C` in the terminal that started it.

## Tests

```powershell
npm test
```

## Next work

1. Check the main flows and phone-width layout in a real browser.
2. Add JSON export and import for study history.
3. Design data for a four-choice quiz.
