import { contextBridge, ipcRenderer } from "electron";
import type { Note } from "./lib/notes";

contextBridge.exposeInMainWorld("notes", {
  list: (): Promise<Note[]> => ipcRenderer.invoke("notes-list"),
  add: (text: string): Promise<Note[]> => ipcRenderer.invoke("notes-add", text),
  delete: (id: string): Promise<Note[]> => ipcRenderer.invoke("notes-delete", id),
  search: (query: string): Promise<Note[]> => ipcRenderer.invoke("notes-search", query),
  exportText: (): Promise<string | null> => ipcRenderer.invoke("notes-export"),
});
