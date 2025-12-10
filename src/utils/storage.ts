import type { Note, Preferences, AppState, Folder } from '../types';

const STORAGE_KEY = 'multilingual-notes-v1';

export function normalizeNote(note: Partial<Note>): Note {
    const now = Date.now();
    return {
        id: note.id || crypto.randomUUID(),
        translations: note.translations || {},
        tags: note.tags || [],
        folderId: note.folderId,
        accentColor: note.accentColor || '#3b82f6',
        isPinned: note.isPinned || false,
        isFavorite: note.isFavorite || false,
        createdAt: note.createdAt || now,
        updatedAt: note.updatedAt || now,
        cardLanguageOverride: note.cardLanguageOverride,
    };
}

export function normalizeFolder(folder: Partial<Folder>): Folder {
    return {
        id: folder.id || crypto.randomUUID(),
        name: folder.name || 'Untitled Folder',
        createdAt: folder.createdAt || Date.now()
    };
}

export function normalizePreferences(prefs: Partial<Preferences>): Preferences {
    return {
        theme: prefs.theme || 'dark',
        globalLanguage: prefs.globalLanguage || 'en',
        viewMode: prefs.viewMode || 'grid',
        sortBy: prefs.sortBy || 'updated',
    };
}

export function loadState(): AppState {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            return getDefaultState();
        }

        const parsed = JSON.parse(stored);
        return {
            notes: (parsed.notes || []).map(normalizeNote),
            folders: (parsed.folders || []).map(normalizeFolder),
            preferences: normalizePreferences(parsed.preferences || {}),
            searchQuery: '',
            filterFavorites: false,
            filterPinned: false,
            filterFutureIdeas: false,
            filterTag: null,
            filterFolder: null,
            sidebarOpen: true,
            sidebarCollapsed: false
        };
    } catch (error) {
        console.error('Failed to load state:', error);
        return getDefaultState();
    }
}

export function saveState(state: AppState): void {
    try {
        const toSave = {
            notes: state.notes,
            folders: state.folders,
            preferences: state.preferences,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (error) {
        console.error('Failed to save state:', error);
    }
}

export function exportData(state: AppState): string {
    const data = {
        version: 1,
        exportedAt: Date.now(),
        notes: state.notes,
        folders: state.folders,
        preferences: state.preferences,
    };
    return JSON.stringify(data, null, 2);
}

export function importData(jsonString: string): { notes: Note[]; folders: Folder[]; preferences: Preferences } {
    try {
        const data = JSON.parse(jsonString);

        // Validate and normalize
        const notes = (data.notes || []).map(normalizeNote);
        const folders = (data.folders || []).map(normalizeFolder);
        const preferences = normalizePreferences(data.preferences || {});

        return { notes, folders, preferences };
    } catch (error) {
        console.error('Failed to import data:', error);
        throw new Error('Invalid import file');
    }
}

function getDefaultState(): AppState {
    return {
        notes: [],
        folders: [],
        preferences: {
            theme: 'dark',
            globalLanguage: 'en',
            viewMode: 'grid',
            sortBy: 'updated',
        },
        searchQuery: '',
        filterFavorites: false,
        filterPinned: false,
        filterFutureIdeas: false,
        filterTag: null,
        filterFolder: null,
        sidebarOpen: true,
        sidebarCollapsed: false
    };
}
