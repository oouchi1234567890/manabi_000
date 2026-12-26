# Manabi

[日本語](README.md) | **English**

<p align="center">
  <img src="docs/images/readme/banner-en.png" alt="Manabi. A white screen, blue and pink. Recall it, then grow stronger." width="880">
</p>

A white screen with blue, black, or pink text. Look at a term, recall the meaning, open the answer, and grow stronger. A black screen with blue text is available too.

## Screens

The usual look is a white screen with blue, black, or pink text.

<p align="center">
  <img src="docs/images/readme/en-home-blue.png" alt="Home screen with a white background and blue text" width="168">
  <img src="docs/images/readme/en-home-black.png" alt="Home screen with a white background and black text" width="168">
  <img src="docs/images/readme/en-home-pink.png" alt="Home screen with a white background and pink text" width="168">
  <img src="docs/images/readme/en-study-black.png" alt="Study screen with a white background and black text" width="168">
  <img src="docs/images/readme/en-study-pink.png" alt="Study screen while recalling a term" width="168">
  <img src="docs/images/readme/en-answer-pink.png" alt="Study screen with the answer open" width="168">
  <img src="docs/images/readme/en-relax-blue.png" alt="Relax mode with blue text" width="168">
</p>

A black screen with blue text is also available.

<p align="center">
  <img src="docs/images/readme/en-home-dark-blue.png" alt="Home screen with a black background and blue text" width="168">
  <img src="docs/images/readme/en-study-dark-blue.png" alt="Study screen with a black background and blue text" width="168">
  <img src="docs/images/readme/en-answer-dark-blue.png" alt="Study screen with the answer open on a black background" width="168">
  <img src="docs/images/readme/en-relax-dark-blue.png" alt="Relax mode with a black background and blue text" width="168">
</p>

- On the home screen, choose blue, black, or pink text on white, or blue text on black.
- In study mode, look at a term and recall the meaning before opening the hint and the definition.
- In relax mode, cards drift by so you can look over the terms.

## Live site

**▶ [Open Manabi](https://oouchi1234567890.github.io/manabi_000/)**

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

1. Check study and saved history on a physical Android device in airplane mode.
2. Add JSON export and import for study history.
3. Design data for a four-choice quiz.

The offline Android app is at `D:\Grok\manabi_000\android` and has been checked on the emulator. See [docs/ANDROID.md](docs/ANDROID.md).
