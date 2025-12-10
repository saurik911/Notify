import { Search, Grid, List, SortAsc } from 'lucide-react';

interface SearchBarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    viewMode: 'grid' | 'list';
    onViewModeChange: (mode: 'grid' | 'list') => void;
    sortBy: 'updated' | 'created' | 'title';
    onSortChange: (sort: 'updated' | 'created' | 'title') => void;
}

export function SearchBar({
    searchQuery,
    onSearchChange,
    viewMode,
    onViewModeChange,
    sortBy,
    onSortChange,
}: SearchBarProps) {
    return (
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Search Input */}
            <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search notes, tags..."
                    className="input-field pl-10 w-full"
                />
            </div>

            {/* View Mode Toggle */}
            <div className="flex gap-2">
                <button
                    onClick={() => onViewModeChange('grid')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-blue-600' : 'glass hover:bg-white/10'
                        }`}
                    title="Grid view"
                >
                    <Grid className="w-5 h-5" />
                </button>
                <button
                    onClick={() => onViewModeChange('list')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-blue-600' : 'glass hover:bg-white/10'
                        }`}
                    title="List view"
                >
                    <List className="w-5 h-5" />
                </button>
            </div>

            {/* Sort Selector */}
            <div className="relative">
                <SortAsc className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none" />
                <select
                    value={sortBy}
                    onChange={(e) => onSortChange(e.target.value as 'updated' | 'created' | 'title')}
                    className="input-field pl-10 pr-4 appearance-none cursor-pointer"
                >
                    <option value="updated" className="bg-gray-900">Recently Updated</option>
                    <option value="created" className="bg-gray-900">Recently Created</option>
                    <option value="title" className="bg-gray-900">Title A-Z</option>
                </select>
            </div>
        </div>
    );
}
