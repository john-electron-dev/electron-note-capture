import test from "node:test";
import assert from "node:assert/strict";
import {
  createNote,
  exportNotesJson,
  exportNotesText,
  extractTags,
  searchNotes,
  type Note,
} from "./notes";

test("createNote rejects blank text and extracts tags", () => {
  assert.equal(createNote("   "), null);
  const note = createNote("Buy milk #shopping #todo", 1000);
  assert.ok(note);
  assert.equal(note.text, "Buy milk #shopping #todo");
  assert.deepEqual(note.tags, ["shopping", "todo"]);
  assert.equal(note.createdAt, 1000);
});

test("extractTags lower-cases and de-duplicates", () => {
  assert.deepEqual(extractTags("a #Work b #work c #home"), ["work", "home"]);
  assert.deepEqual(extractTags("no tags here"), []);
});

test("searchNotes matches text or tags, newest first", () => {
  const notes: Note[] = [
    { id: "1", text: "Buy milk", createdAt: 100, tags: [] },
    { id: "2", text: "Call Anna #work", createdAt: 200, tags: ["work"] },
    { id: "3", text: "Read book", createdAt: 300, tags: [] },
  ];
  assert.deepEqual(searchNotes(notes, "").map((n) => n.id), ["3", "2", "1"]);
  assert.deepEqual(searchNotes(notes, "work").map((n) => n.id), ["2"]);
  assert.deepEqual(searchNotes(notes, "MILK").map((n) => n.id), ["1"]);
  assert.deepEqual(searchNotes(notes, "zzz"), []);
});

test("exportNotesJson round-trips and exportNotesText is readable", () => {
  const notes: Note[] = [
    { id: "1", text: "Hello", createdAt: 0, tags: [] },
  ];
  assert.deepEqual(JSON.parse(exportNotesJson(notes)), notes);
  assert.equal(exportNotesText(notes), "- [1970-01-01T00:00:00.000Z] Hello\n");
  assert.equal(exportNotesText([]), "");
});
