import type { Note, Language, Translation } from '../types';

export interface ContentResult {
    translation: Translation;
    isFallback: boolean;
    actualLanguage: Language;
}

export function pickContent(
    note: Note,
    preferredLanguage: Language
): ContentResult | null {
    // Check if preferred language exists
    if (note.translations[preferredLanguage]) {
        return {
            translation: note.translations[preferredLanguage]!,
            isFallback: false,
            actualLanguage: preferredLanguage,
        };
    }

    // Fallback to first available language
    const availableLanguages = Object.keys(note.translations) as Language[];
    if (availableLanguages.length === 0) {
        return null;
    }

    const fallbackLanguage = availableLanguages[0];
    return {
        translation: note.translations[fallbackLanguage]!,
        isFallback: true,
        actualLanguage: fallbackLanguage,
    };
}

export function formatRelativeTime(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (seconds < 60) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 30) return `${days}d ago`;
    if (months < 12) return `${months}mo ago`;
    return `${years}y ago`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                textArea.remove();
                return true;
            } catch (error) {
                console.error('Fallback: Could not copy text', error);
                textArea.remove();
                return false;
            }
        }
    } catch (error) {
        console.error('Failed to copy', error);
        return false;
    }
}

export function sortNotes(notes: Note[], sortBy: 'updated' | 'created' | 'title'): Note[] {
    const sorted = [...notes];

    // First, separate pinned and non-pinned
    const pinned = sorted.filter(n => n.isPinned);
    const notPinned = sorted.filter(n => !n.isPinned);

    // Sort each group by favorites first, then by the selected sort
    const sortGroup = (group: Note[]) => {
        const favorites = group.filter(n => n.isFavorite);
        const notFavorites = group.filter(n => !n.isFavorite);

        const sortByField = (arr: Note[]) => {
            if (sortBy === 'updated') {
                return arr.sort((a, b) => b.updatedAt - a.updatedAt);
            } else if (sortBy === 'created') {
                return arr.sort((a, b) => b.createdAt - a.createdAt);
            } else {
                // Sort by title (first available translation)
                return arr.sort((a, b) => {
                    const aContent = pickContent(a, 'en');
                    const bContent = pickContent(b, 'en');
                    const aTitle = aContent?.translation.title || '';
                    const bTitle = bContent?.translation.title || '';
                    return aTitle.localeCompare(bTitle);
                });
            }
        };

        return [...sortByField(favorites), ...sortByField(notFavorites)];
    };

    return [...sortGroup(pinned), ...sortGroup(notPinned)];
}

export function filterNotes(
    notes: Note[],
    searchQuery: string,
    filterFavorites: boolean,
    filterPinned: boolean,
    filterTag: string | null
): Note[] {
    let filtered = notes;

    // Filter by favorites
    if (filterFavorites) {
        filtered = filtered.filter(n => n.isFavorite);
    }

    // Filter by pinned
    if (filterPinned) {
        filtered = filtered.filter(n => n.isPinned);
    }

    // Filter by tag
    if (filterTag) {
        filtered = filtered.filter(n => n.tags.includes(filterTag));
    }

    // Search across all translations and tags
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(note => {
            // Search in tags
            if (note.tags.some(tag => tag.toLowerCase().includes(query))) {
                return true;
            }

            // Search in all translations
            return Object.values(note.translations).some(translation => {
                return (
                    translation.title.toLowerCase().includes(query) ||
                    translation.content.toLowerCase().includes(query)
                );
            });
        });
    }

    return filtered;
}

export function getAllTags(notes: Note[]): { tag: string; count: number }[] {
    const tagCounts = new Map<string, number>();

    notes.forEach(note => {
        note.tags.forEach(tag => {
            tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
        });
    });

    return Array.from(tagCounts.entries())
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count);
}
