# NoteCapture — tiny Electron note / clipboard tool demo

A small desktop app (Electron + TypeScript) for quick notes. Press the global
shortcut anywhere to bring the window up, type a note, save it. Notes are
stored locally in a JSON file — no server, no account, no sync.

## What it proves

- Electron main process with `contextIsolation` + preload bridge
- Global shortcut (`Ctrl+Shift+N`, `Cmd+Shift+N` on macOS)
- Local persistence: atomic JSON store in the app's `userData` folder
  (the same pattern works for SQLite — see `src/lib/store.ts`)
- Search across note text and `#tags`, newest first
- Export all notes as plain text
- System tray with Show / Quit menu

## Screenshot (description)

The main window has a note box at the top (“Type a quick note… use #tags
like #work”), a **Save note** button, an **Export as text** button, a search
box, and a list of saved notes with timestamps and a **Delete** button per
note.

## How to run

```bash
npm install
npm test        # builds main code and runs the unit tests
npm run build   # compiles main (tsc) and bundles the renderer (esbuild)
npm run dev     # builds, then launches Electron
```

Packaging (needs a desktop OS with Electron; not tested on this headless VM):

```bash
npm run package
```

## How to test

```bash
npm test
```

Expected: 7 tests pass (note creation, tag extraction, search, export,
JSON store load / add / delete / corrupt-file handling).

## Project layout

```text
src/
  main.ts                  Electron window, tray, global shortcut, IPC handlers
  preload.ts               contextBridge API (window.notes)
  types.ts                 shared Note API types
  lib/notes.ts             pure note logic: create, tags, search, export (tested)
  lib/notes.test.ts        node:test unit tests
  lib/store.ts             atomic JSON store in userData (tested)
  lib/store.test.ts        node:test unit tests (uses a temp dir)
  renderer/index.html      renderer shell
  renderer/renderer.ts     plain-TypeScript UI (no framework)
```

## Demo video script (60–90 seconds)

1. (0:00) Say: “NoteCapture saves a quick note with one shortcut, locally.”
2. (0:10) Press **Ctrl+Shift+N** from another window — the app pops up.
3. (0:20) Type “Call Anna tomorrow #work”, click **Save note**.
4. (0:30) Type a second note, then search for “work” — only the tagged note shows.
5. (0:45) Click **Export as text**, open the exported file.
6. (0:55) Close the window, reopen it from the tray icon.
7. (1:05) End on the README: “Local only · no account · tests included.”

## License

MIT
