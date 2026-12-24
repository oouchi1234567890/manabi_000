# Manabi resume procedure

[日本語](RESUME.md) | **English**

[Design notes](DESIGN.en.md) · [Resume notes](RESUME.en.md)

## Saved state

- The new project folder has been created
- The project name and save location have been decided
- The design notes have been written
- The MVP for phases 0–2 has been implemented
- 8 automated tests pass
- The existing `matrix-learning` project is unchanged

## How to resume tomorrow

1. In Codex, open the local `manabi_000` folder as the working folder.
2. Read `docs/DESIGN.en.md`.
3. Ask Codex to do the following.

> Resume work on Manabi. Check docs/DESIGN.en.md and docs/RESUME.en.md, then implement from the next unfinished phase. Do not change the existing matrix-learning project.

4. Run the automated tests again with `npm test`.
5. Start the local server with `npm start` and check the app in a browser.

## Next concrete work

- At computer width, start focused study and check definition reveal, three-step rating, and history updates
- After a page reload, confirm that “Resume” appears
- Check search, category, weak, and favorite filters
- Check a 320px width in developer tools
- If there are no problems, create the first commit

## Notes

- Do not write into the existing project.
- Copy the source data and manage it in the new project.
- Call self-rating “mastery” and four-choice scoring “accuracy”.
- Do not build a large feature all at once; check each phase in a browser.
