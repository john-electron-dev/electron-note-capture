import * as fs from "node:fs";
import * as path from "node:path";
import type { Note } from "./notes";

/** Tiny local JSON store. Notes live in one file, written atomically. */
export class NoteStore {
  constructor(private filePath: string) {}

  load(): Note[] {
    try {
      const raw = fs.readFileSync(this.filePath, "utf-8");
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (n): n is Note =>
          typeof n === "object" &&
          n !== null &&
          typeof (n as Note).id === "string" &&
          typeof (n as Note).text === "string" &&
          typeof (n as Note).createdAt === "number",
      );
    } catch {
      return [];
    }
  }

  save(notes: Note[]): void {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(notes, null, 2), "utf-8");
    fs.renameSync(tmp, this.filePath);
  }

  add(note: Note): Note[] {
    const notes = this.load();
    notes.push(note);
    this.save(notes);
    return notes;
  }

  delete(id: string): Note[] {
    const notes = this.load().filter((n) => n.id !== id);
    this.save(notes);
    return notes;
  }
}
