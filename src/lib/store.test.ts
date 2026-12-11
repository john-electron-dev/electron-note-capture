import test from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { NoteStore } from "./store";
import type { Note } from "./notes";

function tmpFile(): string {
  return path.join(fs.mkdtempSync(path.join(os.tmpdir(), "notecapture-")), "notes.json");
}

const note = (id: string, text: string): Note => ({
  id,
  text,
  createdAt: 1000,
  tags: [],
});

test("store loads empty when the file does not exist", () => {
  const store = new NoteStore(tmpFile());
  assert.deepEqual(store.load(), []);
});

test("store add / load / delete round-trips", () => {
  const store = new NoteStore(tmpFile());
  store.add(note("1", "first"));
  store.add(note("2", "second"));
  assert.deepEqual(store.load().map((n) => n.id), ["1", "2"]);
  assert.deepEqual(store.delete("1").map((n) => n.id), ["2"]);
  assert.deepEqual(store.load().map((n) => n.id), ["2"]);
});

test("store ignores corrupt JSON and returns an empty list", () => {
  const file = tmpFile();
  fs.writeFileSync(file, "{not json", "utf-8");
  assert.deepEqual(new NoteStore(file).load(), []);
});
