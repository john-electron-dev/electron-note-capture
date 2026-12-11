import type { Note } from "../lib/notes";

const textEl = document.getElementById("text") as HTMLTextAreaElement;
const searchEl = document.getElementById("search") as HTMLInputElement;
const listEl = document.getElementById("list") as HTMLUListElement;
const messageEl = document.getElementById("message") as HTMLParagraphElement;

function render(notes: Note[]): void {
  listEl.innerHTML = "";
  for (const note of notes) {
    const li = document.createElement("li");
    const when = new Date(note.createdAt).toLocaleString();
    li.textContent = `${note.text}  — ${when}`;
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.addEventListener("click", async () => {
      const next = await window.notes.delete(note.id);
      render(next);
    });
    li.appendChild(document.createElement("br"));
    li.appendChild(del);
    listEl.appendChild(li);
  }
  if (notes.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No notes yet.";
    listEl.appendChild(li);
  }
}

async function refresh(): Promise<void> {
  render(await window.notes.search(searchEl.value));
}

document.getElementById("add")?.addEventListener("click", async () => {
  const value = textEl.value;
  if (!value.trim()) {
    messageEl.textContent = "Type a note first.";
    return;
  }
  const next = await window.notes.add(value);
  textEl.value = "";
  messageEl.textContent = "Note saved locally.";
  render(next);
});

document.getElementById("export")?.addEventListener("click", async () => {
  const saved = await window.notes.exportText();
  messageEl.textContent = saved ? `Exported to ${saved}` : "Export cancelled.";
});

searchEl.addEventListener("input", () => void refresh());

void refresh();
