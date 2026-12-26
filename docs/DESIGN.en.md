# Manabi design notes

[日本語](DESIGN.md) | **English**

[Design notes](DESIGN.en.md) · [Resume notes](RESUME.en.md) · [Android notes](ANDROID.md)

> Implementation status: the MVP for phases 0–2 is implemented. Japanese / English switching, hint reveal, relaxed study, and bundled local fonts are in place. 26 automated tests pass. The offline Android app lives at `D:\Grok\manabi_000\android`. Emulator checks in airplane mode covered study and saved history. A physical-device check is still open. See [Android notes](ANDROID.md).

## 1. Decisions

- Project name: **Manabi**
- Japanese name: **まなび**
- Working folder: a `manabi_000` folder created in any working location
- Git repository name: `manabi_000`
- Keep the existing `matrix-learning` project in a separate folder as the reference source, and do not change it.
- Structure the new app so it can be distributed and updated independently of the existing version.
- Live site: `https://oouchi1234567890.github.io/manabi_000/`
- Use `M PLUS Rounded 1c` and `Noto Sans JP` for the interface. Do not connect to Google Fonts. Bundle subset files that contain only the characters used in the app.
- Store font exports in `D:\Grok\manabi_000`. Keep the runtime copy in `assets/fonts/`.
- The Android version is an offline app that can be used for study on the device alone. Study sessions do not use external communication.

## 2. Purpose

Keep the existing “watch flowing cards” experience as relaxed study, and grow it into an active-learning app where the learner recalls each term, rates understanding, and reviews at the right time.

## 3. Basic policy

1. Do not break the existing version.
2. The first release is a static web app that runs with HTML, CSS, and JavaScript only.
3. The app can be used without an account. Study history is saved in the browser’s `localStorage`.
4. Support both computers and smartphones.
5. Distinguish self-rated “mastery” from “accuracy” in a quiz to be added later.
6. Keep study data, screens, and fonts inside the app. Do not fetch them from outside at runtime.
7. Allow the interface, questions, and answers to switch between Japanese and English.

## 4. Scope

### 4.1 Features included in the MVP

- “Relaxed study” using the matrix display
- “Focused study” that shows the term while the definition stays hidden
- Reveal a hint with “Show hint”, then the definition with “Show definition”
- After the reveal, rate yourself in three steps: “Again”, “Got it”, and “Nailed it”
- Automatically schedule the next review from the rating
- Save study history in `localStorage`
- “Resume” using the previous conditions
- Repeat the previous study session
- Category selection
- Search terms and definitions
- Favorites
- Review weak items only
- Show today’s review count, mastery, and study streak
- Reset study data
- Japanese / English language switch
- Light / dark theme and text-color switching
- Local font display using only the characters used in the app

### 4.2 Features to add after the MVP

- Four-choice quiz and accuracy
- Score charts by category
- Timed mock exam
- JSON export and import of history
- Sync across devices
- PWA support
- AI question feature
- Offline Android app

Because the fonts are bundled, the web version can also render without Google Fonts. The Android version is complete when study works in airplane mode after install.

## 5. Screens

### 5.1 Home / dashboard

- “Resume” button
- “Start focused study” button
- “Same as last time” button
- “Relaxed study” button
- Today’s review count
- Mastery
- Number of items whose review date has arrived
- Study streak
- Progress by category
- Japanese / English switch
- Theme switch
- Text-color selection

### 5.2 Focused study screen

1. Show only the term.
2. The learner recalls the meaning.
3. Press “Show hint”.
4. Show the hint.
5. Press “Show definition”.
6. Show the definition.
7. Choose “Again”, “Got it”, or “Nailed it”.
8. Save the result and move to the next card.

Supporting actions: favorite, end study, previous card, term text size, and keyboard controls. Rating buttons stay hidden until the definition is shown.

### 5.3 Study item selection screen

- Category
- All / unlearned / due / weak / favorites
- Search text
- Session size (10, 20, 50, all)

The initial categories of the existing data are AI / G-Certification, Applied Information / fundamentals, Security, Network / DB / Cloud, and Law / Ethics / Management. Finer groups such as DB will be supported after tags are added to the source data.

### 5.4 Relaxed study screen

- Watch terms and definitions on flowing cards
- Filter by category, study set, and search
- Adjust color, card count, speed, text size, order, and position
- Full-screen display

## 6. Review logic

| Rating | Default next review |
| --- | --- |
| Again | After 10 minutes |
| Got it | Next day |
| Nailed it (first time) | After 3 days |
| Nailed it (twice in a row) | After 7 days |
| Nailed it (three or more in a row) | After 14 days |

Choosing “Again” or “Got it” resets the consecutive mastery count to 0. The default question order is overdue “Again” items, overdue “Got it” items, other due items, then unlearned items. Avoid showing the same term twice in a row.

Stored rating values are `unknown` (Again), `unsure` (Got it), and `known` (Nailed it).

## 7. Data design

### 7.1 Study item

Japanese data lives in `src/data/knowledge.js`. English data lives in `src/data/english.js`. The set contains 780 Japanese cards and matching English questions and answers.

```js
{
  id: "security:stable-hash",
  category: "security",
  title: "用語",
  description: "説明",
  tags: []
}
```

Generate the ID stably from the category and term name so history is not lost when the data is reordered. Check for duplicate IDs at startup.

### 7.2 Per-item history

```js
{
  rating: "known | unsure | unknown",
  reviewCount: 0,
  knownStreak: 0,
  lastReviewedAt: null,
  nextReviewAt: null,
  favorite: false
}
```

### 7.3 App state

The `localStorage` key is `recall-matrix.state.v1`.

```js
{
  schemaVersion: 1,
  items: {},
  dailyStats: {},
  settings: {},
  lastSession: null,
  lastCompletedSession: null
}
```

If saved data is corrupt, do not stop the app. Quarantine the bad data and return to the initial state.

### 7.4 Fonts

- Families: `M PLUS Rounded 1c` (400 / 500 / 700 / 800 / 900) and `Noto Sans JP` (400)
- Runtime files: `assets/fonts/*.subset.woff2` and `assets/fonts/fonts.css`
- Character set: text used in the interface, study data, and English data
- Export location: `D:\Grok\manabi_000\fonts\subset\`
- Regular body text is about 10% heavier than the original outlines, with corners rounded slightly toward a circle. Heavier weights gain only as much weight and rounding as their counters can keep open
- When new terms add characters, rebuild the fonts with `D:\Grok\manabi_000\tools\adjust-fonts.py` and copy them back to `assets/fonts/`
- License: SIL Open Font License 1.1. Notices live in `THIRD_PARTY_NOTICES.md` and `assets/fonts/OFL-*.txt`. The bundled files are modified subsets

## 8. Technical structure

The first release is a static setup that does not require a build.

```text
manabi_000/
├─ index.html
├─ README.md
├─ README.en.md
├─ THIRD_PARTY_NOTICES.md
├─ package.json
├─ assets/
│  ├─ css/app.css
│  └─ fonts/
│     ├─ fonts.css
│     ├─ *.subset.woff2
│     └─ OFL-*.txt
├─ src/
│  ├─ app.js
│  ├─ data/knowledge.js
│  ├─ data/english.js
│  ├─ phrases.js
│  ├─ summary.js
│  ├─ storage.js
│  ├─ scheduler.js
│  └─ relax-order.js
├─ tools/
│  └─ serve.js
├─ tests/
│  ├─ data.test.js
│  ├─ phrases.test.js
│  ├─ relax-order.test.js
│  ├─ scheduler.test.js
│  ├─ storage.test.js
│  └─ summary.test.js
└─ docs/
   ├─ DESIGN.md
   ├─ DESIGN.en.md
   ├─ RESUME.md
   ├─ RESUME.en.md
   └─ ANDROID.md
```

`index.html` loads `assets/fonts/fonts.css` and `assets/css/app.css`. Split processing into screens, storage, and review calculation so the review logic can be unit-tested.

For a local check, run `npm start` and open `http://127.0.0.1:4173`. Run automated tests with `npm test`.

## 9. Accessibility and usability

- Make every action possible from the keyboard.
- Do not express mastery by color alone; combine wording and icons.
- Make the focus position visible.
- Use a responsive layout that works from a 320px width.
- Reduce animation when the OS asks for reduced motion.
- Give buttons a large enough tap area.

## 10. Privacy and safety

- Do not send study history to a server.
- Show on screen that the save location is on the device in use.
- Delete all history only after a confirmation screen.
- Do not connect to Google Fonts, a CDN, or an external API at runtime.
- When copying source data, fonts, or icons, carry over the license notices as well.
- The Android version does not request the `INTERNET` permission and keeps study data on the device.

## 11. Implementation phases

### Phase 0: Foundation

- Initialize a new Git repository
- Create the basic directories
- Copy the needed data and licenses from the existing version
- Implement data conversion and the duplicate-ID check

### Phase 1: Focused-study MVP

- Focused study screen
- Hint and definition show/hide
- Three-step rating
- Next-review calculation
- History storage
- Resume from the previous session

### Phase 2: Selection and review

- Category filter
- Search
- Favorites
- Weak-item review
- Dashboard
- Study streak
- Relaxed study
- Japanese / English switch

### Phase 3: Quality checks

- Check the smartphone layout
- Check keyboard operation
- Test corrupt and migrated saved data
- Unit-test review calculation
- Confirm the existing version was not changed
- Confirm local font display and that study does not make external requests

### Phase 4: Quiz

- Design four-choice question data
- Scoring and explanations for each choice
- Accuracy and scores by category
- Mock exam

### Phase 5: Offline Android app

- Bundle the web assets into Android `assets`
- Show them in a WebView without the `INTERNET` permission
- Check study and history storage in airplane mode

Done for the emulator. The project is `D:\Grok\manabi_000\android`, the display name is まなび, and the package is `jp.manabi.app`. The WebView loads `https://appassets.androidplatform.net/index.html`. On the `ManabiPhone` emulator in airplane mode, home, focused study, hint, definition, rating, relaxed study, English, dark mode, and history after relaunch all worked. The APK has no `INTERNET` permission. A physical-device check remains.

Details are in [Android notes](ANDROID.md).

## 12. MVP acceptance criteria

- Study can start on first launch.
- Rating buttons stay unavailable until the definition is shown.
- Three-step ratings remain after a reload.
- The next review date is set correctly from the rating.
- Due items are asked before unlearned items.
- Category, search, favorites, and weak filters can be combined.
- Study can resume with the previous conditions.
- Today’s review count, mastery, and study streak display correctly.
- Main actions work at a 320px width and at a typical computer width.
- The existing `matrix-learning` project is unchanged.
- The interface does not use Google Fonts.
- Study actions do not make external requests.

## 13. Test policy

- Automatically test review intervals and priority.
- Check `localStorage` when it is empty, valid, from an older version, and corrupt.
- Test date boundaries and the study streak with a fixed clock.
- Manually check main actions at computer width and at a phone-like width.
- Check that all 780 data IDs are unique and that required fields are present.
- Check that all 780 Japanese cards have English terms and definitions.
- In the browser Network panel, confirm that study does not request `fonts.googleapis.com` or `fonts.gstatic.com`.

## 14. Open questions

- Generate four-choice questions automatically from existing terms, or write dedicated questions by hand?
- What format should JSON export and import of history use?
- Should the Android version be for personal devices only, or published on Google Play?

Relaxed study, Japanese / English switching, GitHub Pages publishing, local font bundling, and the emulator check of the offline Android app are already done. Remaining work is a physical-device offline check, JSON history import/export, and four-choice questions.
