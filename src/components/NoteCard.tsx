import { motion } from 'framer-motion';
import { Star, Pin, Copy, Eye, Languages, AlertCircle, Edit, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Note, Language } from '../types';
import { LANGUAGES } from '../types';
import { pickContent, formatRelativeTime } from '../utils/helpers';

interface NoteCardProps {
    note: Note;
    globalLanguage: Language;
    viewMode: 'grid' | 'list';
    onToggleFavorite: () => void;
    onTogglePin: () => void;
    onCopy: () => void;
    onView: () => void;
    onSetCardLanguage: (lang: Language | undefined) => void;
    onEdit: () => void;
    onDelete: () => void;
    onTagClick: (tag: string) => void;
}

export function NoteCard({
    note,
    globalLanguage,
    viewMode,
    onToggleFavorite,
    onTogglePin,
    onCopy,
    onView,
    onSetCardLanguage,
    onEdit,
    onDelete,
    onTagClick,
}: NoteCardProps) {
    const selectedLanguage = note.cardLanguageOverride || globalLanguage;
    const contentResult = pickContent(note, selectedLanguage);

    if (!contentResult) {
        return null;
    }

    const { translation, isFallback, actualLanguage } = contentResult;
    const availableLanguages = Object.keys(note.translations) as Language[];

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`card group ${viewMode === 'grid' ? 'min-h-[320px] flex flex-col' : ''}`}
            style={{ borderLeftColor: note.accentColor, borderLeftWidth: '4px' }}
        >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-3 mb-4">
                <div className="flex-1 min-w-0">
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 text-shadow break-words">
                        {translation.title}
                    </h3>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-3">
                        {note.isPinned && (
                            <span className="badge badge-pinned">
                                <Pin className="w-3 h-3" />
                                Pinned
                            </span>
                        )}
                        {note.isFavorite && (
                            <span className="badge badge-favorite">
                                <Star className="w-3 h-3" />
                                Favorite
                            </span>
                        )}
                        {isFallback && (
                            <span className="badge badge-fallback">
                                <AlertCircle className="w-3 h-3" />
                                Fallback ({LANGUAGES.find(l => l.code === actualLanguage)?.flag})
                            </span>
                        )}
                        {note.cardLanguageOverride && (
                            <span className="badge badge-override">
                                <Languages className="w-3 h-3" />
                                Override
                            </span>
                        )}
                    </div>

                    {/* Tags */}
                    {note.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {note.tags.map((tag) => (
                                <button
                                    key={tag}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onTagClick(tag);
                                    }}
                                    className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs transition-all border border-white/10 hover:border-white/20 cursor-pointer"
                                    title={`Filter by #${tag}`}
                                >
                                    #{tag}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex sm:flex-col gap-2 flex-wrap sm:flex-nowrap">
                    <button
                        onClick={onToggleFavorite}
                        className={`p-2.5 rounded-lg transition-all glow-on-hover ${note.isFavorite ? 'text-yellow-400 bg-yellow-500/20 border border-yellow-500/30' : 'glass hover:bg-white/10'
                            }`}
                        title="Toggle favorite"
                    >
                        <Star className="w-5 h-5" fill={note.isFavorite ? 'currentColor' : 'none'} />
                    </button>
                    <button
                        onClick={onTogglePin}
                        className={`p-2.5 rounded-lg transition-all glow-on-hover ${note.isPinned ? 'text-purple-400 bg-purple-500/20 border border-purple-500/30' : 'glass hover:bg-white/10'
                            }`}
                        title="Toggle pin"
                    >
                        <Pin className="w-5 h-5" fill={note.isPinned ? 'currentColor' : 'none'} />
                    </button>

                    {/* Language Override Selector */}
                    <div className="relative group/lang">
                        <button
                            className="p-2.5 rounded-lg glass hover:bg-white/10 transition-all glow-on-hover"
                            title="Card language"
                        >
                            <Languages className="w-5 h-5" />
                        </button>
                        <div className="absolute right-0 top-full mt-2 glass-strong rounded-lg p-2 min-w-[150px] opacity-0 invisible group-hover/lang:opacity-100 group-hover/lang:visible transition-all z-10 shadow-xl">
                            <button
                                onClick={() => onSetCardLanguage(undefined)}
                                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all ${!note.cardLanguageOverride ? 'bg-gradient-to-r from-purple-600 to-indigo-600' : 'hover:bg-white/5'
                                    }`}
                            >
                                🌐 Global
                            </button>
                            {availableLanguages.map((lang) => {
                                const langInfo = LANGUAGES.find(l => l.code === lang);
                                return (
                                    <button
                                        key={lang}
                                        onClick={() => onSetCardLanguage(lang)}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all ${note.cardLanguageOverride === lang ? 'bg-gradient-to-r from-purple-600 to-indigo-600' : 'hover:bg-white/5'
                                            }`}
                                    >
                                        {langInfo?.flag} {langInfo?.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <button
                        onClick={onCopy}
                        className="p-2.5 rounded-lg glass hover:bg-white/10 transition-all glow-on-hover"
                        title="Copy content"
                    >
                        <Copy className="w-5 h-5" />
                    </button>
                    <button
                        onClick={onView}
                        className="p-2.5 rounded-lg glass hover:bg-white/10 transition-all glow-on-hover"
                        title="View full note"
                    >
                        <Eye className="w-5 h-5" />
                    </button>
                    <button
                        onClick={onEdit}
                        className="p-2.5 rounded-lg glass hover:bg-white/10 transition-all glow-on-hover"
                        title="Edit note"
                    >
                        <Edit className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => {
                            if (confirm('Are you sure you want to delete this note?')) {
                                onDelete();
                            }
                        }}
                        className="p-2.5 rounded-lg glass hover:bg-red-500/20 hover:text-red-400 transition-all glow-on-hover"
                        title="Delete note"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Content Preview */}
            <div className={`flex-1 prose prose-invert prose-sm max-w-none mb-4 ${viewMode === 'grid' ? 'line-clamp-6' : 'line-clamp-3'}`}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {translation.content}
                </ReactMarkdown>
            </div>

            {/* Footer */}
            <div className="text-xs text-white/40 mt-auto pt-4 border-t border-white/5">
                Updated {formatRelativeTime(note.updatedAt)}
            </div>
        </motion.div>
    );
}
