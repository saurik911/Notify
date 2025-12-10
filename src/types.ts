export type Language = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'zh' | 'ar' | 'pt' | 'ru' | 'it';

export interface Translation {
    title: string;
    content: string;
}

export interface Note {
    id: string;
    translations: Partial<Record<Language, Translation>>;
    tags: string[];
    folderId?: string;
    accentColor: string;
    isPinned: boolean;
    isFavorite: boolean;
    createdAt: number;
    updatedAt: number;
    cardLanguageOverride?: Language;
}

export interface Folder {
    id: string;
    name: string;
    createdAt: number;
}

export interface Preferences {
    theme: 'light' | 'dark'; // Added theme
    globalLanguage: Language;
    viewMode: 'grid' | 'list';
    sortBy: 'updated' | 'created' | 'title';
}

export interface AppState {
    notes: Note[];
    folders: Folder[];
    preferences: Preferences;
    searchQuery: string;
    filterFavorites: boolean;
    filterPinned: boolean;
    filterFutureIdeas: boolean;
    filterTag: string | null;
    filterFolder: string | null;
    sidebarOpen: boolean;
    sidebarCollapsed: boolean;
}

export const LANGUAGES: { code: Language; name: string; flag: string }[] = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'pt', name: 'Português', flag: '🇵🇹' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'it', name: 'Italiano', flag: '🇮🇹' },
];

export const ACCENT_COLORS = [
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Purple', value: '#a855f7' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Green', value: '#10b981' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Teal', value: '#14b8a6' },
];
