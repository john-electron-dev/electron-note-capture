import { app, BrowserWindow, Tray, Menu, dialog, globalShortcut, ipcMain, nativeImage } from "electron";
import * as fs from "node:fs";
import * as path from "node:path";
import { NoteStore } from "./lib/store";
import { createNote, exportNotesText, searchNotes } from "./lib/notes";

let win: BrowserWindow | null = null;
let tray: Tray | null = null;
let store: NoteStore | null = null;

function createWindow(): void {
  win = new BrowserWindow({
    width: 720,
    height: 560,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, "renderer", "index.html"));
  win.on("closed", () => {
    win = null;
  });
}

function showWindow(): void {
  if (!win) createWindow();
  else {
    win.show();
    win.focus();
  }
}

function createTray(): void {
  tray = new Tray(nativeImage.createEmpty());
  tray.setToolTip("NoteCapture — quick notes");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Show NoteCapture", click: showWindow },
      { type: "separator" },
      { label: "Quit", click: () => app.quit() },
    ]),
  );
  tray.on("click", showWindow);
}

app.whenReady().then(() => {
  const dataDir = app.getPath("userData");
  store = new NoteStore(path.join(dataDir, "notes.json"));
  createWindow();
  createTray();

  // Global shortcut: Ctrl+Shift+N (Cmd+Shift+N on macOS) to capture a note.
  const shortcut = process.platform === "darwin" ? "CommandOrControl+Shift+N" : "Control+Shift+N";
  const registered = globalShortcut.register(shortcut, showWindow);
  if (!registered) console.warn(`Could not register global shortcut ${shortcut}`);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

function requireStore(): NoteStore {
  if (!store) throw new Error("Note store is not ready yet");
  return store;
}

ipcMain.handle("notes-list", () => requireStore().load());
ipcMain.handle("notes-add", (_event, text: string) => {
  const note = createNote(text);
  if (!note) return requireStore().load();
  return requireStore().add(note);
});
ipcMain.handle("notes-delete", (_event, id: string) => requireStore().delete(id));
ipcMain.handle("notes-search", (_event, query: string) =>
  searchNotes(requireStore().load(), query),
);
ipcMain.handle("notes-export", async () => {
  if (!win) return null;
  const text = exportNotesText(requireStore().load());
  const result = await dialog.showSaveDialog(win, {
    defaultPath: "notes.txt",
    filters: [{ name: "Text", extensions: ["txt"] }],
  });
  if (result.canceled || !result.filePath) return null;
  fs.writeFileSync(result.filePath, text, "utf-8");
  return result.filePath;
});
