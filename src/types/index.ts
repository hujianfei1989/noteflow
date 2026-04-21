// Note types
export interface Note {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  isFavorite: boolean;
}

// Folder types
export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  color?: string;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Tag types
export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}

// Link types for backlinks
export interface Link {
  id: string;
  sourceNoteId: string;
  targetNoteId: string;
  targetBlockId?: string;
  createdAt: Date;
}

// View types
export type ViewType = 'all' | 'favorites' | 'trash' | 'tag' | 'folder' | 'search';

export interface ViewState {
  type: ViewType;
  folderId?: string | null;
  tagId?: string | null;
  searchQuery?: string;
}

// Editor state
export interface EditorState {
  currentNoteId: string | null;
  isDirty: boolean;
  wordCount: number;
  charCount: number;
  readTime: number;
}

// UI State
export interface UIState {
  sidebarCollapsed: boolean;
  showSidebar: boolean;
  showCommandPalette: boolean;
  showSearch: boolean;
  activeModal: string | null;
  theme: 'light' | 'dark' | 'auto';
}

// Search result
export interface SearchResult {
  note: Note;
  matches: Array<{
    field: 'title' | 'content';
    snippet: string;
    positions: Array<[number, number]>;
  }>;
  score: number;
}
