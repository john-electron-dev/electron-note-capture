import type { Note } from "./lib/notes";

export interface NoteApi {
  list: () => Promise<Note[]>;
  add: (text: string) => Promise<Note[]>;
  delete: (id: string) => Promise<Note[]>;
  search: (query: string) => Promise<Note[]>;
  exportText: () => Promise<string | null>;
}

declare global {
  interface Window {
    notes: NoteApi;
  }
}
