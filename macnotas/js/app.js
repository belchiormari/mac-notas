let data = loadData();
let state = {
  selectedFolderId: null, // null = "Todas as notas"
  selectedNoteId: null,
  searchQuery: "",
};

const el = {
  folderList: document.getElementById("folder-list"),
  noteList: document.getElementById("note-list"),
  search: document.getElementById("search-input"),
  newNoteBtn: document.getElementById("new-note-btn"),
  newFolderBtn: document.getElementById("new-folder-btn"),
  deleteNoteBtn: document.getElementById("delete-note-btn"),
  editorEmpty: document.getElementById("editor-empty"),
  editorPane: document.getElementById("editor-pane"),
  noteTitle: document.getElementById("note-title"),
  noteTags: document.getElementById("note-tags"),
  noteContent: document.getElementById("note-content"),
  toolbar: document.getElementById("toolbar"),
};

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plainText(html) {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || "";
}

function matchesSearch(note, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  const haystack = [note.title, plainText(note.contentHtml), ...(note.tags || [])]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

function visibleNotes() {
  return data.notes
    .filter((n) => (state.selectedFolderId === null ? true : n.folderId === state.selectedFolderId))
    .filter((n) => matchesSearch(n, state.searchQuery))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function renderFolders() {
  const items = [
    `<li class="folder-item ${state.selectedFolderId === null ? "active" : ""}" data-folder-id="">
       <span class="folder-name">Todas as notas</span>
       <span class="folder-count">${data.notes.length}</span>
     </li>`,
  ];
  for (const folder of data.folders) {
    const count = data.notes.filter((n) => n.folderId === folder.id).length;
    items.push(`
      <li class="folder-item ${state.selectedFolderId === folder.id ? "active" : ""}" data-folder-id="${folder.id}">
        <span class="folder-name">${escapeHtml(folder.name)}</span>
        <span class="folder-count">${count}</span>
        <button class="folder-delete" data-folder-id="${folder.id}" title="Excluir pasta" aria-label="Excluir pasta">×</button>
      </li>
    `);
  }
  el.folderList.innerHTML = items.join("");
}

function renderNoteList() {
  const notes = visibleNotes();
  if (notes.length === 0) {
    el.noteList.innerHTML = `<li class="note-list-empty">Nenhuma nota encontrada.</li>`;
    return;
  }
  el.noteList.innerHTML = notes
    .map((note) => {
      const snippet = plainText(note.contentHtml).slice(0, 80);
      return `
        <li class="note-item ${note.id === state.selectedNoteId ? "active" : ""}" data-note-id="${note.id}">
          <div class="note-item-title">${escapeHtml(note.title || "Sem título")}</div>
          <div class="note-item-meta">${formatDate(note.updatedAt)}</div>
          <div class="note-item-snippet">${escapeHtml(snippet)}</div>
        </li>
      `;
    })
    .join("");
}

function currentNote() {
  return data.notes.find((n) => n.id === state.selectedNoteId) || null;
}

function renderEditor() {
  const note = currentNote();
  if (!note) {
    el.editorEmpty.hidden = false;
    el.editorPane.hidden = true;
    return;
  }
  el.editorEmpty.hidden = true;
  el.editorPane.hidden = false;
  el.noteTitle.value = note.title;
  el.noteTags.value = (note.tags || []).join(", ");
  if (el.noteContent.innerHTML !== note.contentHtml) {
    el.noteContent.innerHTML = note.contentHtml;
  }
}

function renderAll() {
  renderFolders();
  renderNoteList();
  renderEditor();
}

function selectNote(noteId) {
  state.selectedNoteId = noteId;
  renderNoteList();
  renderEditor();
}

function selectFolder(folderId) {
  state.selectedFolderId = folderId || null;
  const notes = visibleNotes();
  if (!notes.find((n) => n.id === state.selectedNoteId)) {
    state.selectedNoteId = notes[0] ? notes[0].id : null;
  }
  renderAll();
}

el.newNoteBtn.addEventListener("click", () => {
  const note = createNote(data, state.selectedFolderId);
  state.selectedNoteId = note.id;
  renderAll();
  el.noteTitle.focus();
});

el.newFolderBtn.addEventListener("click", () => {
  const name = prompt("Nome da nova pasta:");
  if (name && name.trim()) {
    createFolder(data, name.trim());
    renderFolders();
  }
});

el.folderList.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".folder-delete");
  if (deleteBtn) {
    e.stopPropagation();
    const folderId = deleteBtn.dataset.folderId;
    if (confirm("Excluir esta pasta? As notas dela irão para 'Todas as notas'.")) {
      deleteFolder(data, folderId);
      if (state.selectedFolderId === folderId) state.selectedFolderId = null;
      renderAll();
    }
    return;
  }
  const item = e.target.closest(".folder-item");
  if (item) {
    selectFolder(item.dataset.folderId || null);
  }
});

el.noteList.addEventListener("click", (e) => {
  const item = e.target.closest(".note-item");
  if (item) {
    selectNote(item.dataset.noteId);
  }
});

el.search.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderNoteList();
});

el.deleteNoteBtn.addEventListener("click", () => {
  const note = currentNote();
  if (!note) return;
  if (confirm("Excluir esta nota?")) {
    deleteNote(data, note.id);
    state.selectedNoteId = null;
    renderAll();
  }
});

let saveTimer = null;
function scheduleSave(changes) {
  const note = currentNote();
  if (!note) return;
  updateNote(data, note.id, changes);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    renderFolders();
    renderNoteList();
  }, 300);
}

el.noteTitle.addEventListener("input", (e) => {
  scheduleSave({ title: e.target.value });
});

el.noteTags.addEventListener("input", (e) => {
  const tags = e.target.value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  scheduleSave({ tags });
});

el.noteContent.addEventListener("input", () => {
  scheduleSave({ contentHtml: el.noteContent.innerHTML });
});

el.toolbar.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-command]");
  if (!btn) return;
  el.noteContent.focus();
  const command = btn.dataset.command;
  const value = btn.dataset.value || undefined;
  document.execCommand(command, false, value);
  scheduleSave({ contentHtml: el.noteContent.innerHTML });
});

function init() {
  const notes = visibleNotes();
  state.selectedNoteId = notes[0] ? notes[0].id : null;
  renderAll();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  }
}

init();
