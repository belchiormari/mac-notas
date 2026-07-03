const STORAGE_KEY = "mac-notas:data";

function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function defaultData() {
  const now = Date.now();
  return {
    folders: [],
    notes: [
      {
        id: generateId(),
        title: "Bem-vindo ao mac-notas",
        contentHtml:
          "<p>Este é o seu bloco de notas. Use o botão <strong>+</strong> para criar uma nova nota, organize por pastas na barra lateral e use a busca para encontrar qualquer coisa rapidamente.</p>",
        folderId: null,
        tags: ["bem-vindo"],
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const data = defaultData();
    saveData(data);
    return data;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.folders) || !Array.isArray(parsed.notes)) {
      throw new Error("invalid shape");
    }
    return parsed;
  } catch (err) {
    const data = defaultData();
    saveData(data);
    return data;
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function createFolder(data, name) {
  const folder = { id: generateId(), name };
  data.folders.push(folder);
  saveData(data);
  return folder;
}

function renameFolder(data, folderId, name) {
  const folder = data.folders.find((f) => f.id === folderId);
  if (folder) {
    folder.name = name;
    saveData(data);
  }
}

function deleteFolder(data, folderId) {
  data.folders = data.folders.filter((f) => f.id !== folderId);
  data.notes.forEach((note) => {
    if (note.folderId === folderId) note.folderId = null;
  });
  saveData(data);
}

function createNote(data, folderId) {
  const now = Date.now();
  const note = {
    id: generateId(),
    title: "Nova nota",
    contentHtml: "",
    folderId: folderId || null,
    tags: [],
    createdAt: now,
    updatedAt: now,
  };
  data.notes.unshift(note);
  saveData(data);
  return note;
}

function updateNote(data, noteId, changes) {
  const note = data.notes.find((n) => n.id === noteId);
  if (note) {
    Object.assign(note, changes, { updatedAt: Date.now() });
    saveData(data);
  }
  return note;
}

function deleteNote(data, noteId) {
  data.notes = data.notes.filter((n) => n.id !== noteId);
  saveData(data);
}
