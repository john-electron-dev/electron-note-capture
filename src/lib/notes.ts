/** Pure, Electron-free note helpers. These are what the tests cover. */

export interface Note {
  id: string;
  text: string;
  createdAt: number;
  tags: string[];
}

export function createNote(text: string, now: number = Date.now()): Note | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  return {
    id: `note-${now}-${Math.random().toString(36).slice(2, 8)}`,
    text: trimmed,
    createdAt: now,
    tags: extractTags(trimmed),
  };
}

export function extractTags(text: string): string[] {
  const tags = [...text.matchAll(/#([\p{L}\p{N}_-]+)/gu)].map((m) => m[1].toLowerCase());
  return [...new Set(tags)];
}

export function searchNotes(notes: Note[], query: string): Note[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...notes].sort((a, b) => b.createdAt - a.createdAt);
  return notes
    .filter(
      (n) =>
        n.text.toLowerCase().includes(q) ||
        n.tags.some((t) => t.includes(q)),
    )
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function exportNotesJson(notes: Note[]): string {
  return JSON.stringify(notes, null, 2) + "\n";
}

export function exportNotesText(notes: Note[]): string {
  return notes
    .map((n) => `- [${new Date(n.createdAt).toISOString()}] ${n.text}`)
    .join("\n") + (notes.length ? "\n" : "");
}
