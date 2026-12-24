# Manabi design notes

[日本語](DESIGN.md) | **English**

[Design notes](DESIGN.en.md) · [Resume notes](RESUME.en.md)

> Implementation status: the MVP for phases 0–2 is implemented. Automated tests and data checks have been added. Final visual review in a real browser remains an open item.

## 1. Decisions

- Project name: **Manabi**
- Japanese name: **まなび**
- Working folder: a `manabi_000` folder created in any working location
- Git repository name: `manabi_000`
- Keep the existing `matrix-learning` project in a separate folder as the reference source, and do not change it.
- Structure the new app so it can be distributed and updated independently of the existing version.

## 2. Purpose

Keep the existing “watch flowing cards” experience as relaxed study, and grow it into an active-learning app where the learner recalls each term, rates understanding, and reviews at the right time.

## 3. Basic policy

1. Do not break the existing version.
2. The first release is a static web app that runs with HTML, CSS, and JavaScript only.
3. The app can be used without an account. Study history is saved in the browser’s `localStorage`.
4. Support both computers and smartphones.
5. Distinguish self-rated “mastery” from “accuracy” in a quiz to be added later.

## 4. Scope

### 4.1 Features included in the MVP

- “Relaxed study” using the matrix display
- “Focused study” that shows the term while the definition stays hidden
- Reveal the definition with a tap or button
- After the reveal, rate yourself in three steps: “Again”, “Got it”, and “Nailed it”
- Automatically schedule the next review from the rating
- Save study history in `localStorage`
- “Resume” using the previous conditions
- Category selection
- Search terms and definitions
- Favorites
- Review weak items only
- Show today’s review count, mastery, and study streak
- Reset study data

### 4.2 Features to add after the MVP

- Four-choice quiz and accuracy
- Score charts by category
- Timed mock exam
- JSON export and import of history
- Sync across devices
- PWA support and offline use
- AI question feature

## 5. Screens

### 5.1 Home / dashboard

- “Resume” button
- “Start focused study” button
- “Relaxed study” button
- Today’s review count
- Mastery
- Number of items whose review date has arrived
- Study streak
- Progress by category

### 5.2 Focused study screen

1. Show only the term.
2. The learner recalls the meaning.
3. Press “Show definition”.
4. Show the definition.
5. Choose “Again”, “Got it”, or “Nailed it”.
6. Save the result and move to the next card.

Supporting actions: favorite, end study, previous card, and keyboard controls.

### 5.3 Study item selection screen

- Category
- All / unlearned / due / weak / favorites
- Search text
- Session size (10, 20, 50, all)

The initial categories of the existing data are AI / G-Certification, Applied Information / fundamentals, Security, Network / DB / Cloud, and Law / Ethics / Management. Finer groups such as DB will be supported after tags are added to the source data.

## 6. Review logic

| Rating | Default next review |
| --- | --- |
| Again | After 10 minutes |
| Got it | Next day |
| Nailed it (first time) | After 3 days |
| Nailed it (twice in a row) | After 7 days |
| Nailed it (three or more in a row) | After 14 days |

Choosing “Again” or “Got it” resets the consecutive mastery count to 0. The default question order is overdue “Again” items, overdue “Got it” items, other due items, then unlearned items. Avoid showing the same term twice in a row.

## 7. Data design

### 7.1 Study item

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

If saved data is corrupt, do not stop the app. Offer a backup export and allow a return to the initial state.

## 8. Technical structure

The first release is a static setup that does not require a build.

```text
manabi_000/
├─ index.html
├─ README.md
├─ README.en.md
├─ THIRD_PARTY_NOTICES.md
├─ assets/
│  ├─ css/app.css
│  └─ icons/
├─ src/
│  ├─ app.js
│  ├─ data/knowledge.js
│  ├─ storage.js
│  ├─ scheduler.js
│  ├─ dashboard.js
│  └─ study.js
├─ tests/
│  ├─ scheduler.test.js
│  └─ storage.test.js
└─ docs/
   ├─ DESIGN.md
   ├─ DESIGN.en.md
   ├─ RESUME.md
   └─ RESUME.en.md
```

Split processing into screens, storage, and review calculation so the review logic can be unit-tested.

## 9. Accessibility and usability

- Make every action possible from the keyboard.
- Do not express mastery by color alone; combine wording and icons.
- Make the focus position visible.
- Use a responsive layout that works from a 320px width.
- Reduce animation when the OS asks for reduced motion.
- Give buttons a large enough tap area.

## 10. Privacy and safety

- The MVP does not send study history to a server.
- Show on screen that the save location is the browser in use.
- Delete all history only after a confirmation screen.
- When copying source data or Lucide icons, carry over the license notices as well.

## 11. Implementation phases

### Phase 0: Foundation

- Initialize a new Git repository
- Create the basic directories
- Copy the needed data and licenses from the existing version
- Implement data conversion and the duplicate-ID check

### Phase 1: Focused-study MVP

- Focused study screen
- Definition show/hide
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

### Phase 3: Quality checks

- Check the smartphone layout
- Check keyboard operation
- Test corrupt and migrated saved data
- Unit-test review calculation
- Confirm the existing version was not changed

### Phase 4: Quiz

- Design four-choice question data
- Scoring and explanations for each choice
- Accuracy and scores by category
- Mock exam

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

## 13. Test policy

- Automatically test review intervals and priority.
- Check `localStorage` when it is empty, valid, from an older version, and corrupt.
- Test date boundaries and the study streak with a fixed clock.
- Manually check main actions at computer width and at a phone-like width.
- Check that all 780 data IDs are unique and that required fields are present.

## 14. Open questions

- At the first public release, fully port relaxed study, or ship focused study first?
- Generate four-choice questions automatically from existing terms, or write dedicated questions by hand?
- Which GitHub Pages repository owner and visibility should be used?

The recommendation is to ship the Japanese version and the focused-study MVP first, then add relaxed study and four-choice questions after quality checks.
