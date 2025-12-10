import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import type { Note, Language, Folder, Preferences } from './types';
import { loadState, saveState, exportData, importData } from './utils/storage';
import { sortNotes, filterNotes, getAllTags, pickContent, copyToClipboard } from './utils/helpers';
import { runSelfTests } from './utils/selfTests';
import { Sidebar } from './components/Sidebar';
import { SearchBar } from './components/SearchBar';
import { NoteCard } from './components/NoteCard';
import { NoteViewer } from './components/NoteViewer';
import { NoteEditor } from './components/NoteEditor';
import { ToastContainer } from './components/Toast';
import type { ToastProps } from './components/Toast';

interface AppState {
  notes: Note[];
  folders: Folder[];
  viewingNote: Note | null;
  editingNote: Note | null;
  searchQuery: string;
  filterTag: string | null;
  filterFolder: string | null;
  filterFavorites: boolean;
  filterPinned: boolean;
  filterFutureIdeas: boolean;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  preferences: Preferences;
}

const initialState: AppState = {
  notes: [],
  folders: [],
  viewingNote: null,
  editingNote: null,
  searchQuery: '',
  filterTag: null,
  filterFolder: null,
  filterFavorites: false,
  filterPinned: false,
  filterFutureIdeas: false,
  sidebarOpen: true,
  sidebarCollapsed: false,
  preferences: {
    theme: 'dark',
    globalLanguage: 'en',
    viewMode: 'grid',
    sortBy: 'updated',
  },
};

function App() {
  const [state, setState] = useState<AppState>(() => {
    const loaded = loadState();
    if (loaded) {
      return {
        ...initialState,
        ...loaded,
        filterFutureIdeas: false,
        sidebarCollapsed: false,
        // Ensure folders is initialized
        folders: loaded.folders || []
      };
    }
    return initialState;
  });

  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const [viewingNote, setViewingNote] = useState<Note | null>(null);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Run self-tests on mount
  useEffect(() => {
    runSelfTests();
  }, []);

  // Save state whenever it changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  const addToast = (type: ToastProps['type'], message: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, type, message, onClose: () => { } }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleCreateFolder = () => {
    const name = prompt('Folder Name:');
    if (name) {
      if (state.folders.some(f => f.name.toLowerCase() === name.toLowerCase())) {
        addToast('error', 'Folder already exists');
        return;
      }
      const newFolder: Folder = {
        id: crypto.randomUUID(),
        name,
        createdAt: Date.now()
      };
      setState(prev => ({
        ...prev,
        folders: [...prev.folders, newFolder]
      }));
      addToast('success', 'Folder created');
    }
  };

  const handleSaveNote = (note: Note) => {
    const existing = state.notes.find((n) => n.id === note.id);
    if (existing) {
      setState({
        ...state,
        notes: state.notes.map((n) => (n.id === note.id ? note : n)),
      });
      addToast('success', 'Note updated successfully');
    } else {
      setState({
        ...state,
        notes: [...state.notes, note],
      });
      addToast('success', 'Note created successfully');
    }
  };

  const handleDeleteNote = (noteId: string) => {
    if (confirm('Are you sure you want to delete this note?')) {
      setState({
        ...state,
        notes: state.notes.filter((n) => n.id !== noteId),
      });
      setIsEditorOpen(false);
      setEditingNote(null);
      addToast('success', 'Note deleted successfully');
    }
  };

  const handleToggleFavorite = (noteId: string) => {
    setState({
      ...state,
      notes: state.notes.map((n) =>
        n.id === noteId ? { ...n, isFavorite: !n.isFavorite } : n
      ),
    });
  };

  const handleTogglePin = (noteId: string) => {
    setState({
      ...state,
      notes: state.notes.map((n) =>
        n.id === noteId ? { ...n, isPinned: !n.isPinned } : n
      ),
    });
  };

  const handleCopyNote = (note: Note) => {
    const selectedLanguage = note.cardLanguageOverride || state.preferences.globalLanguage;
    const contentResult = pickContent(note, selectedLanguage);

    if (!contentResult) {
      addToast('error', 'No content available');
      return;
    }

    if (contentResult.isFallback) {
      const langName = selectedLanguage.toUpperCase();
      addToast('error', `Nothing to copy in ${langName}`);
      return;
    }

    copyToClipboard(contentResult.translation.content).then((success) => {
      if (success) {
        addToast('success', 'Content copied to clipboard');
      } else {
        addToast('error', 'Failed to copy content');
      }
    });
  };

  const handleSetCardLanguage = (noteId: string, language: Language | undefined) => {
    setState({
      ...state,
      notes: state.notes.map((n) =>
        n.id === noteId ? { ...n, cardLanguageOverride: language } : n
      ),
    });
  };

  const handleExport = () => {
    try {
      const json = exportData(state);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `notes-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast('success', 'Notes exported successfully');
    } catch (error) {
      addToast('error', 'Failed to export notes');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = event.target?.result as string;
          const { notes, preferences, folders } = importData(json);
          setState({
            ...state,
            notes,
            preferences,
            // Import folders if they exist in data, else keep existing or default
            folders: folders || state.folders || [],
            filterFutureIdeas: false,
            sidebarCollapsed: false
          });
          addToast('success', 'Notes imported successfully');
        } catch (error) {
          addToast('error', 'Failed to import notes');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  // Filter and sort notes
  let filteredNotesList = filterNotes(
    state.notes,
    state.searchQuery,
    state.filterFavorites,
    state.filterPinned,
    state.filterTag
  );

  // Apply Custom Filters
  if (state.filterFutureIdeas) {
    filteredNotesList = filteredNotesList.filter(note =>
      note.tags.some(t => {
        const tag = t.toLowerCase();
        return tag === 'idea' || tag === 'future' || tag === 'future idea' || tag === 'future-idea';
      })
    );
  }

  if (state.filterFolder) {
    filteredNotesList = filteredNotesList.filter(note => note.folderId === state.filterFolder);
  }

  const sortedNotes = sortNotes(filteredNotesList, state.preferences.sortBy);

  // Get counts and tags
  const favoritesCount = state.notes.filter((n) => n.isFavorite).length;
  const pinnedCount = state.notes.filter((n) => n.isPinned).length;
  const allTags = getAllTags(state.notes);

  return (
    <div className="min-h-screen">
      {/* Sidebar */}
      <Sidebar
        isOpen={state.sidebarOpen}
        isCollapsed={state.sidebarCollapsed}
        onToggle={() => setState({ ...state, sidebarOpen: !state.sidebarOpen })}
        onCollapse={() => setState({ ...state, sidebarCollapsed: !state.sidebarCollapsed })}
        globalLanguage={state.preferences.globalLanguage}
        onLanguageChange={(lang) =>
          setState({
            ...state,
            preferences: { ...state.preferences, globalLanguage: lang },
          })
        }
        favoritesCount={favoritesCount}
        pinnedCount={pinnedCount}
        tags={allTags}
        folders={state.folders}
        selectedTag={state.filterTag}
        selectedFolder={state.filterFolder}
        onTagSelect={(tag) => setState({ ...state, filterTag: tag, filterFolder: null, filterFavorites: false, filterPinned: false, filterFutureIdeas: false })}
        onFolderSelect={(folderId) => setState({ ...state, filterFolder: folderId, filterTag: null, filterFavorites: false, filterPinned: false, filterFutureIdeas: false })}
        onCreateFolder={handleCreateFolder}
        onShowAll={() =>
          setState({ ...state, filterFavorites: false, filterPinned: false, filterFutureIdeas: false, filterTag: null, filterFolder: null })
        }
        onShowFavorites={() =>
          setState({ ...state, filterFavorites: true, filterPinned: false, filterFutureIdeas: false, filterTag: null, filterFolder: null })
        }
        onShowPinned={() =>
          setState({ ...state, filterFavorites: false, filterPinned: true, filterFutureIdeas: false, filterTag: null, filterFolder: null })
        }
        onShowFutureIdeas={() =>
          setState({ ...state, filterFavorites: false, filterPinned: false, filterFutureIdeas: true, filterTag: null, filterFolder: null })
        }
        filterFavorites={state.filterFavorites}
        filterPinned={state.filterPinned}
        filterFutureIdeas={state.filterFutureIdeas}
        onExport={handleExport}
        onImport={handleImport}
      />

      {/* Main Content */}
      <main
        className={`transition-all duration-300 min-h-screen ${state.sidebarOpen ? (state.sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-80') : 'lg:ml-0'
          } p-4 sm:p-6 lg:p-8`}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold mb-3 text-shadow bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
              Multilingual Note Cards
            </h1>
            <p className="text-white/70 text-lg font-medium">
              {sortedNotes.length} {sortedNotes.length === 1 ? 'note' : 'notes'}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => {
                setEditingNote(null);
                setIsEditorOpen(true);
              }}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              New Note
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <SearchBar
          searchQuery={state.searchQuery}
          onSearchChange={(query) => setState({ ...state, searchQuery: query })}
          viewMode={state.preferences.viewMode}
          onViewModeChange={(mode) =>
            setState({
              ...state,
              preferences: { ...state.preferences, viewMode: mode },
            })
          }
          sortBy={state.preferences.sortBy}
          onSortChange={(sort) =>
            setState({
              ...state,
              preferences: { ...state.preferences, sortBy: sort },
            })
          }
        />

        {/* Notes Content */}
        {sortedNotes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white/40 text-lg mb-4">No notes found</p>
            <button
              onClick={() => {
                setEditingNote(null);
                setIsEditorOpen(true);
              }}
              className="btn-primary"
            >
              Create your first note
            </button>
          </div>
        ) : (
          <div
            className={
              state.preferences.viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
                : 'flex flex-col gap-4'
            }
          >
            <AnimatePresence>
              {sortedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  globalLanguage={state.preferences.globalLanguage}
                  viewMode={state.preferences.viewMode}
                  onToggleFavorite={() => handleToggleFavorite(note.id)}
                  onTogglePin={() => handleTogglePin(note.id)}
                  onCopy={() => handleCopyNote(note)}
                  onView={() => setViewingNote(note)}
                  onSetCardLanguage={(lang) => handleSetCardLanguage(note.id, lang)}
                  onEdit={() => {
                    setEditingNote(note);
                    setIsEditorOpen(true);
                  }}
                  onDelete={() => handleDeleteNote(note.id)}
                  onTagClick={(tag) => setState({ ...state, filterTag: tag, filterFolder: null, filterFavorites: false, filterPinned: false, filterFutureIdeas: false })}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Note Viewer */}
      {viewingNote && (
        <NoteViewer
          note={viewingNote}
          globalLanguage={state.preferences.globalLanguage}
          onClose={() => setViewingNote(null)}
          onCopy={() => handleCopyNote(viewingNote)}
          onSetCardLanguage={(lang) => handleSetCardLanguage(viewingNote.id, lang)}
        />
      )}

      {/* Note Editor */}
      <NoteEditor
        note={editingNote}
        folders={state.folders}
        isOpen={isEditorOpen}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingNote(null);
        }}
        onSave={handleSaveNote}
        onDelete={editingNote ? () => handleDeleteNote(editingNote.id) : undefined}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;
