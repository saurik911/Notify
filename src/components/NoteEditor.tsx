import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2 } from 'lucide-react';
import type { Note, Language, Translation, Folder } from '../types';
import { LANGUAGES, ACCENT_COLORS } from '../types';

interface NoteEditorProps {
    note: Note | null;
    folders: Folder[];
    isOpen: boolean;
    onClose: () => void;
    onSave: (note: Note) => void;
    onDelete?: () => void;
}

export function NoteEditor({ note, folders, isOpen, onClose, onSave, onDelete }: NoteEditorProps) {
    const [selectedLanguage, setSelectedLanguage] = useState<Language>(
        note ? (Object.keys(note.translations)[0] as Language) || 'en' : 'en'
    );
    const [translations, setTranslations] = useState<Partial<Record<Language, Translation>>>(
        note?.translations || {}
    );
    const [tags, setTags] = useState(note?.tags.join(', ') || '');
    const [folderId, setFolderId] = useState<string | undefined>(note?.folderId);
    const [accentColor, setAccentColor] = useState(note?.accentColor || '#3b82f6');
    const [isPinned, setIsPinned] = useState(note?.isPinned || false);

    useEffect(() => {
        if (isOpen) {
            if (note) {
                setTranslations(note.translations);
                setTags(note.tags.join(', '));
                setFolderId(note.folderId);
                setAccentColor(note.accentColor);
                setIsPinned(note.isPinned);
                // Select the first available language in the note, or global default
                const firstLang = (Object.keys(note.translations)[0] as Language) || 'en';
                setSelectedLanguage(firstLang);
            } else {
                // Reset for new note
                setTranslations({});
                setTags('');
                setFolderId(undefined);
                setAccentColor(ACCENT_COLORS[0].value);
                setIsPinned(false);
                setSelectedLanguage('en');
            }
        }
    }, [isOpen, note]);

    const currentTranslation = translations[selectedLanguage] || { title: '', content: '' };

    const handleSave = () => {
        if (Object.keys(translations).length === 0) {
            alert('Please add at least one translation');
            return;
        }

        const savedNote: Note = {
            id: note?.id || crypto.randomUUID(),
            translations,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
            folderId,
            accentColor,
            isPinned,
            isFavorite: note?.isFavorite || false,
            createdAt: note?.createdAt || Date.now(),
            updatedAt: Date.now(),
            cardLanguageOverride: note?.cardLanguageOverride,
        };

        onSave(savedNote);
        onClose();
    };

    const handleUpdateTranslation = (title: string, content: string) => {
        setTranslations({
            ...translations,
            [selectedLanguage]: { title, content },
        });
    };

    const handleDeleteTranslation = (lang: Language) => {
        const newTranslations = { ...translations };
        delete newTranslations[lang];
        setTranslations(newTranslations);

        // Switch to another language if current is deleted
        if (lang === selectedLanguage) {
            const remaining = Object.keys(newTranslations) as Language[];
            if (remaining.length > 0) {
                setSelectedLanguage(remaining[0]);
            } else {
                setSelectedLanguage('en');
            }
        }
    };

    const handleAddLanguage = (lang: Language) => {
        if (!translations[lang]) {
            setTranslations({
                ...translations,
                [lang]: { title: '', content: '' },
            });
            setSelectedLanguage(lang);
        }
    };

    const availableLanguages = Object.keys(translations) as Language[];


    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="glass-strong rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">{note ? 'Edit Note' : 'New Note'}</h2>
                        <button
                            onClick={onClose}
                            className="glass p-2 rounded-lg hover:bg-white/10 transition-all"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Language Tabs */}
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                        {LANGUAGES.map((lang) => { // Iterate over all LANGUAGES, not just available ones
                            const translationExists = !!translations[lang.code];
                            const isCurrent = selectedLanguage === lang.code;
                            const hasContent = translationExists && (translations[lang.code]?.title || translations[lang.code]?.content);

                            return (
                                <button
                                    key={lang.code}
                                    onClick={() => {
                                        setSelectedLanguage(lang.code);
                                        if (!translationExists) {
                                            handleAddLanguage(lang.code); // Automatically add if not present
                                        }
                                    }}
                                    className={`px-4 py-2.5 rounded-lg transition-all flex items-center gap-2 whitespace-nowrap font-medium ${isCurrent ? 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-lg shadow-purple-500/30' : 'glass hover:bg-white/10'
                                        } ${!translationExists ? 'opacity-60' : ''}`} // Dim if no translation yet
                                >
                                    {lang.flag} {lang.name}
                                    {translationExists && (
                                        <span className={`w-2 h-2 rounded-full ${hasContent ? 'bg-green-400' : 'bg-yellow-400'}`} title={hasContent ? 'Content exists' : 'Empty translation'}></span>
                                    )}
                                    {translationExists && availableLanguages.length > 1 && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteTranslation(lang.code);
                                            }}
                                            className="ml-1 hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Content Editor */}
                    <div className="flex-1 overflow-y-auto scrollbar-thin space-y-4 mb-4">
                        <div>
                            <label className="block text-sm text-white/60 mb-2">Title</label>
                            <input
                                type="text"
                                value={currentTranslation.title}
                                onChange={(e) => handleUpdateTranslation(e.target.value, currentTranslation.content)}
                                placeholder="Enter title..."
                                className="input-field w-full"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-white/60 mb-2">Content (Markdown)</label>
                            <textarea
                                value={currentTranslation.content}
                                onChange={(e) => handleUpdateTranslation(currentTranslation.title, e.target.value)}
                                placeholder="Enter content in markdown..."
                                className="input-field w-full min-h-[200px] resize-y font-mono text-sm"
                            />
                        </div>

                        {/* Tags and Folder */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-white/60 mb-2">Tags (comma-separated)</label>
                                <input
                                    type="text"
                                    value={tags}
                                    onChange={(e) => setTags(e.target.value)}
                                    placeholder="work, personal, ideas..."
                                    className="input-field w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-white/60 mb-2">Folder</label>
                                <select
                                    value={folderId || ''}
                                    onChange={(e) => setFolderId(e.target.value || undefined)}
                                    className="input-field w-full"
                                >
                                    <option value="">No Folder</option>
                                    {folders.map(f => (
                                        <option key={f.id} value={f.id} className="bg-gray-900">{f.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-white/60 mb-2">Accent Color</label>
                                <div className="flex gap-2 flex-wrap">
                                    {ACCENT_COLORS.map((color) => (
                                        <button
                                            key={color.value}
                                            onClick={() => setAccentColor(color.value)}
                                            className={`w-10 h-10 rounded-lg transition-all ${accentColor === color.value ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900' : ''
                                                }`}
                                            style={{ backgroundColor: color.value }}
                                            title={color.name}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-white/60 mb-2">Options</label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isPinned}
                                        onChange={(e) => setIsPinned(e.target.checked)}
                                        className="w-4 h-4 rounded"
                                    />
                                    <span className="text-sm">Pin this note</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex gap-3 pt-4 border-t border-white/10">
                        {note && onDelete && (
                            <button
                                onClick={onDelete}
                                className="btn-secondary text-red-400 hover:bg-red-500/10"
                            >
                                Delete Note
                            </button>
                        )}
                        <div className="flex-1" />
                        <button onClick={onClose} className="btn-secondary">
                            Cancel
                        </button>
                        <button onClick={handleSave} className="btn-primary">
                            {note ? 'Save Changes' : 'Create Note'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
