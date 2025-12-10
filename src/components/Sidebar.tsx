import { motion } from 'framer-motion';
import { Home, Star, Pin, Tag, Globe, ChevronLeft, ChevronRight, Download, Upload, Lightbulb, PanelLeftClose, PanelLeftOpen, Folder, Plus } from 'lucide-react';
import type { Language, Folder as FolderType } from '../types';
import { LANGUAGES } from '../types';

interface SidebarProps {
    isOpen: boolean;
    isCollapsed: boolean;
    onToggle: () => void;
    onCollapse: () => void;
    globalLanguage: Language;
    onLanguageChange: (lang: Language) => void;
    favoritesCount: number;
    pinnedCount: number;
    tags: { tag: string; count: number }[];
    folders: FolderType[];
    selectedTag: string | null;
    selectedFolder: string | null;
    onTagSelect: (tag: string | null) => void;
    onFolderSelect: (folderId: string | null) => void;
    onCreateFolder: () => void;
    onShowAll: () => void;
    onShowFavorites: () => void;
    onShowPinned: () => void;
    onShowFutureIdeas: () => void;
    filterFavorites: boolean;
    filterPinned: boolean;
    filterFutureIdeas: boolean;
    onExport: () => void;
    onImport: () => void;
}

export function Sidebar({
    isOpen,
    isCollapsed,
    onToggle,
    onCollapse,
    globalLanguage,
    onLanguageChange,
    favoritesCount,
    pinnedCount,
    tags,
    folders,
    selectedTag,
    selectedFolder,
    onTagSelect,
    onFolderSelect,
    onCreateFolder,
    onShowAll,
    onShowFavorites,
    onShowPinned,
    onShowFutureIdeas,
    filterFavorites,
    filterPinned,
    filterFutureIdeas,
    onExport,
    onImport,
}: SidebarProps) {
    return (
        <>
            {/* Toggle button */}
            <button
                onClick={onToggle}
                className={`fixed top-4 left-4 z-50 glass p-2 rounded-lg hover:bg-white/10 transition-all ${isOpen ? 'lg:hidden' : ''}`}
                title="Open Sidebar"
            >
                {isOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </button>

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{
                    x: isOpen ? 0 : -320,
                    width: isCollapsed ? 80 : 320,
                }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className={`fixed left-0 top-0 h-screen glass-strong border-r border-white/10 p-4 sm:p-6 overflow-y-auto scrollbar-thin z-40 ${isCollapsed ? 'w-20' : 'w-80'}`}
            >
                <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} mb-8`}>
                    {!isCollapsed && <h1 className="text-3xl font-bold text-shadow bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent whitespace-nowrap">📝 Notes</h1>}
                    {isCollapsed && <span className="text-2xl">📝</span>}

                    <div className="flex gap-2">
                        <button
                            onClick={onCollapse}
                            className="hidden lg:block glass p-2 rounded-lg hover:bg-white/10 transition-all glow-on-hover"
                            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                        >
                            {isCollapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
                        </button>

                        {!isCollapsed && (
                            <button
                                onClick={onToggle}
                                className="lg:hidden glass p-2 rounded-lg hover:bg-white/10 transition-all glow-on-hover"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Global Language Selector */}
                <div className="mb-6">
                    {!isCollapsed && (
                        <div className="flex items-center gap-2 mb-3 text-sm text-white/60">
                            <Globe className="w-4 h-4" />
                            <span>Global Language</span>
                        </div>
                    )}
                    {isCollapsed ? (
                        <div className="flex justify-center" title="Global Language">
                            <button className="glass p-2 rounded-lg"><Globe className="w-5 h-5" /></button>
                        </div>
                    ) : (
                        <select
                            value={globalLanguage}
                            onChange={(e) => onLanguageChange(e.target.value as Language)}
                            className="input-field w-full"
                        >
                            {LANGUAGES.map((lang) => (
                                <option key={lang.code} value={lang.code} className="bg-gray-900">
                                    {lang.flag} {lang.name}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Navigation */}
                <nav className="space-y-2">
                    <button
                        onClick={onShowAll}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${!filterFavorites && !filterPinned && !filterFutureIdeas && !selectedTag && !selectedFolder
                                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/30'
                                : 'hover:bg-white/5'
                            } ${isCollapsed ? 'justify-center px-2' : ''}`}
                        title="All Notes"
                    >
                        <Home className="w-5 h-5 min-w-[20px]" />
                        {!isCollapsed && <span className="flex-1 text-left">All Notes</span>}
                    </button>

                    <button
                        onClick={onShowFavorites}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${filterFavorites ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-lg shadow-yellow-500/30' : 'hover:bg-white/5'
                            } ${isCollapsed ? 'justify-center px-2' : ''}`}
                        title="Favorites"
                    >
                        <Star className="w-5 h-5 min-w-[20px]" fill={filterFavorites ? 'currentColor' : 'none'} />
                        {!isCollapsed && (
                            <>
                                <span className="flex-1 text-left">Favorites</span>
                                {favoritesCount > 0 && (
                                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs">
                                        {favoritesCount}
                                    </span>
                                )}
                            </>
                        )}
                    </button>

                    <button
                        onClick={onShowPinned}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${filterPinned ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30' : 'hover:bg-white/5'
                            } ${isCollapsed ? 'justify-center px-2' : ''}`}
                        title="Pinned"
                    >
                        <Pin className="w-5 h-5 min-w-[20px]" fill={filterPinned ? 'currentColor' : 'none'} />
                        {!isCollapsed && (
                            <>
                                <span className="flex-1 text-left">Pinned</span>
                                {pinnedCount > 0 && (
                                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs">
                                        {pinnedCount}
                                    </span>
                                )}
                            </>
                        )}
                    </button>

                    <button
                        onClick={onShowFutureIdeas}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${filterFutureIdeas ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/30' : 'hover:bg-white/5'
                            } ${isCollapsed ? 'justify-center px-2' : ''}`}
                        title="Future Ideas"
                    >
                        <Lightbulb className="w-5 h-5 min-w-[20px]" fill={filterFutureIdeas ? 'currentColor' : 'none'} />
                        {!isCollapsed && <span className="flex-1 text-left">Future Ideas</span>}
                    </button>
                </nav>

                {/* Folders Section */}
                <div className="mt-8">
                    {!isCollapsed && (
                        <div className="flex items-center justify-between mb-3 text-sm text-white/60">
                            <div className="flex items-center gap-2">
                                <Folder className="w-4 h-4" />
                                <span>Folders</span>
                            </div>
                            <button onClick={onCreateFolder} className="hover:text-white transition-colors" title="New Folder">
                                <Plus className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                    {isCollapsed && <div className="h-px bg-white/10 my-4"></div>}

                    <div className="space-y-1">
                        {isCollapsed && (
                            <button onClick={onCreateFolder} className="w-full flex justify-center py-2 hover:bg-white/5 rounded-lg text-white/60 hover:text-white" title="New Folder">
                                <Plus className="w-5 h-5" />
                            </button>
                        )}

                        {folders.map((folder) => (
                            <button
                                key={folder.id}
                                onClick={() => onFolderSelect(selectedFolder === folder.id ? null : folder.id)}
                                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all font-medium ${selectedFolder === folder.id
                                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-blue-500/30'
                                        : 'hover:bg-white/5 text-white/80'
                                    } ${isCollapsed ? 'justify-center px-2' : ''}`}
                                title={folder.name}
                            >
                                <Folder className="w-4 h-4 min-w-[16px]" />
                                {!isCollapsed && <span className="flex-1 text-left truncate">{folder.name}</span>}
                            </button>
                        ))}
                        {folders.length === 0 && !isCollapsed && (
                            <p className="text-xs text-white/40 px-3 italic">No folders created</p>
                        )}
                    </div>
                </div>

                {/* Tags */}
                {tags.length > 0 && (
                    <div className="mt-8">
                        {!isCollapsed && (
                            <div className="flex items-center gap-2 mb-3 text-sm text-white/60">
                                <Tag className="w-4 h-4" />
                                <span>Tags</span>
                            </div>
                        )}
                        {isCollapsed && <div className="h-px bg-white/10 my-4"></div>}

                        <div className="space-y-1">
                            {tags.map(({ tag, count }) => (
                                <button
                                    key={tag}
                                    onClick={() => onTagSelect(selectedTag === tag ? null : tag)}
                                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all font-medium ${selectedTag === tag
                                            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/30'
                                            : 'hover:bg-white/5 text-white/80'
                                        } ${isCollapsed ? 'justify-center px-2' : ''}`}
                                    title={`#${tag}`}
                                >
                                    {isCollapsed ? (
                                        <span className="text-xs font-bold">#</span>
                                    ) : (
                                        <>
                                            <span className="flex-1 text-left truncate">#{tag}</span>
                                            <span className="text-xs text-white/60">{count}</span>
                                        </>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Import/Export Section */}
                <div className={`mt-8 pt-6 border-t border-white/10 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
                    {!isCollapsed && (
                        <div className="flex items-center gap-2 mb-3 text-sm text-white/60">
                            <Download className="w-4 h-4" />
                            <span>Data Management</span>
                        </div>
                    )}
                    <div className="space-y-2 w-full">
                        <button
                            onClick={onImport}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg glass hover:bg-white/10 transition-all font-medium ${isCollapsed ? 'justify-center px-2' : ''}`}
                            title="Import Notes"
                        >
                            <Upload className="w-5 h-5 min-w-[20px]" />
                            {!isCollapsed && <span className="flex-1 text-left">Import Notes</span>}
                        </button>
                        <button
                            onClick={onExport}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg glass hover:bg-white/10 transition-all font-medium ${isCollapsed ? 'justify-center px-2' : ''}`}
                            title="Export Notes"
                        >
                            <Download className="w-5 h-5 min-w-[20px]" />
                            {!isCollapsed && <span className="flex-1 text-left">Export Notes</span>}
                        </button>
                    </div>
                </div>
            </motion.aside>

            {/* Backdrop for mobile */}
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onToggle}
                    className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-30"
                />
            )}
        </>
    );
}
