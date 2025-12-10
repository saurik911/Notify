import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Note, Language } from '../types';
import { LANGUAGES } from '../types';
import { pickContent } from '../utils/helpers';

interface NoteViewerProps {
    note: Note | null;
    globalLanguage: Language;
    onClose: () => void;
    onCopy: () => void;
    onSetCardLanguage: (lang: Language | undefined) => void;
}

export function NoteViewer({
    note,
    globalLanguage,
    onClose,
    onCopy,
    onSetCardLanguage,
}: NoteViewerProps) {
    if (!note) return null;

    const selectedLanguage = note.cardLanguageOverride || globalLanguage;
    const contentResult = pickContent(note, selectedLanguage);

    if (!contentResult) return null;

    const { translation } = contentResult;
    const availableLanguages = Object.keys(note.translations) as Language[];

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
                    className="glass-strong rounded-2xl p-6 max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
                    style={{ borderLeftColor: note.accentColor, borderLeftWidth: '6px' }}
                >
                    {/* Header */}
                    <div className="flex items-start gap-4 mb-6 pb-4 border-b border-white/10">
                        <div className="flex-1 min-w-0">
                            <h2 className="text-4xl sm:text-5xl font-extrabold mb-4 text-shadow bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent break-words">
                                {translation.title}
                            </h2>
                            {note.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {note.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="px-2 py-1 rounded-md bg-white/5 text-white/60 text-sm"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={onClose}
                            className="glass p-2 rounded-lg hover:bg-white/10 transition-all flex-shrink-0"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Language Selector & Copy */}
                    <div className="flex gap-2 mb-4">
                        <select
                            value={note.cardLanguageOverride || ''}
                            onChange={(e) => onSetCardLanguage(e.target.value ? e.target.value as Language : undefined)}
                            className="input-field flex-1"
                        >
                            <option value="" className="bg-gray-900">🌐 Global ({LANGUAGES.find(l => l.code === globalLanguage)?.name})</option>
                            {availableLanguages.map((lang) => {
                                const langInfo = LANGUAGES.find(l => l.code === lang);
                                return (
                                    <option key={lang} value={lang} className="bg-gray-900">
                                        {langInfo?.flag} {langInfo?.name}
                                    </option>
                                );
                            })}
                        </select>
                        <button
                            onClick={onCopy}
                            className="btn-secondary flex items-center gap-2"
                        >
                            <Copy className="w-5 h-5" />
                            Copy
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto scrollbar-thin prose prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {translation.content}
                        </ReactMarkdown>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
