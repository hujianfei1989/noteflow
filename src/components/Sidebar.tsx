import { useState, useEffect, useMemo } from 'react'
import { useAppStore } from '../stores/useAppStore'
import type { Note, Folder, ViewState } from '../types'
import {
  FileText,
  Folder as FolderIcon,
  Plus,
  Search,
  Star,
  Trash2,
  ChevronRight,
  ChevronDown,
  Settings,
  Clock,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react'
import { cn, formatRelativeTime } from '../lib/utils'
import * as db from '../lib/db'

export function Sidebar() {
  const {
    notes,
    folders,
    currentNote,
    viewState,
    setViewState,
    setCurrentNote,
    createNote,
    loadInitialData,
  } = useAppStore()

  const [isCollapsed, setIsCollapsed] = useState(false)
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreatingFolder, setIsCreatingFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [searchResults, setSearchResults] = useState<Note[]>([])

  useEffect(() => {
    loadInitialData()
  }, [])

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      const results = notes.filter(
        (note) =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query)
      )
      setSearchResults(results)
    } else {
      setSearchResults([])
    }
  }, [searchQuery, notes])

  // Filter notes based on current view
  const filteredNotes = useMemo(() => {
    switch (viewState.type) {
      case 'favorites':
        return notes.filter((n) => n.isFavorite && !n.deletedAt)
      case 'trash':
        return notes.filter((n) => n.deletedAt)
      case 'folder':
        return notes.filter(
          (n) => n.folderId === viewState.folderId && !n.deletedAt
        )
      case 'search':
        return searchResults
      default:
        return notes.filter((n) => !n.deletedAt)
    }
  }, [notes, viewState, searchResults])

  const handleCreateNote = async () => {
    const newNote = await createNote(viewState.folderId)
    setCurrentNote(newNote)
  }

  const handleCreateFolder = async () => {
    if (newFolderName.trim()) {
      await db.createFolder({
        name: newFolderName.trim(),
        parentId: null,
      })
      setNewFolderName('')
      setIsCreatingFolder(false)
      useAppStore.getState().refreshFolders()
    }
  }

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev)
      if (next.has(folderId)) {
        next.delete(folderId)
      } else {
        next.add(folderId)
      }
      return next
    })
  }

  // Build folder tree
  const folderTree = useMemo(() => {
    return folders.filter((f) => f.parentId === null)
  }, [folders])

  if (isCollapsed) {
    return (
      <div className="w-14 bg-bg-secondary border-r border-border flex flex-col items-center py-4 gap-2 flex-shrink-0">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
          title="展开侧边栏"
        >
          <PanelLeft size={20} />
        </button>
        <div className="w-8 h-px bg-border my-2" />
        <button
          onClick={handleCreateNote}
          className="p-2 rounded-lg text-accent hover:bg-accent/10 transition-colors"
          title="新建笔记"
        >
          <Plus size={20} />
        </button>
        <button
          onClick={() => setViewState({ type: 'all' })}
          className={`p-2 rounded-lg transition-colors ${
            viewState.type === 'all'
              ? 'text-accent bg-accent/10'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
          }`}
          title="全部笔记"
        >
          <FileText size={20} />
        </button>
        <button
          onClick={() => setViewState({ type: 'favorites' })}
          className={`p-2 rounded-lg transition-colors ${
            viewState.type === 'favorites'
              ? 'text-warning bg-warning/10'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
          }`}
          title="收藏"
        >
          <Star size={20} />
        </button>
        <button
          onClick={() => setViewState({ type: 'trash' })}
          className={`p-2 rounded-lg transition-colors ${
            viewState.type === 'trash'
              ? 'text-error bg-error/10'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
          }`}
          title="回收站"
        >
          <Trash2 size={20} />
        </button>
      </div>
    )
  }

  return (
    <div className="w-72 bg-bg-secondary border-r border-border flex flex-col flex-shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">N</span>
          </div>
          <span className="font-semibold text-text-primary">NoteFlow</span>
        </div>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-1.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
          title="收起侧边栏"
        >
          <PanelLeftClose size={18} />
        </button>
      </div>

      {/* New Note Button */}
      <div className="p-3">
        <button
          onClick={handleCreateNote}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-lg font-medium transition-colors"
        >
          <Plus size={18} />
          新建笔记
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            type="text"
            placeholder="搜索笔记..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              if (e.target.value) {
                setViewState({ type: 'search' })
              } else {
                setViewState({ type: 'all' })
              }
            }}
            className="w-full pl-9 pr-3 py-2 bg-bg-primary border border-border rounded-lg text-sm placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors"
          />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-2">
        {/* Quick Access */}
        <div className="mb-4">
          <div className="px-3 py-1.5 text-xs font-medium text-text-tertiary uppercase tracking-wider">
            快速访问
          </div>
          <nav className="space-y-0.5">
            <NavItem
              icon={<FileText size={18} />}
              label="全部笔记"
              count={notes.filter((n) => !n.deletedAt).length}
              isActive={viewState.type === 'all'}
              onClick={() => {
                setViewState({ type: 'all' })
                setSearchQuery('')
              }}
            />
            <NavItem
              icon={<Star size={18} />}
              label="收藏"
              count={notes.filter((n) => n.isFavorite && !n.deletedAt).length}
              isActive={viewState.type === 'favorites'}
              onClick={() => {
                setViewState({ type: 'favorites' })
                setSearchQuery('')
              }}
            />
            <NavItem
              icon={<Clock size={18} />}
              label="最近编辑"
              isActive={false}
              onClick={() => {}}
            />
            <NavItem
              icon={<Trash2 size={18} />}
              label="回收站"
              count={notes.filter((n) => n.deletedAt).length}
              isActive={viewState.type === 'trash'}
              onClick={() => {
                setViewState({ type: 'trash' })
                setSearchQuery('')
              }}
            />
          </nav>
        </div>

        {/* Folders */}
        <div className="mb-4">
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="text-xs font-medium text-text-tertiary uppercase tracking-wider">
              文件夹
            </span>
            <button
              onClick={() => setIsCreatingFolder(true)}
              className="p-1 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
              title="新建文件夹"
            >
              <Plus size={14} />
            </button>
          </div>

          {isCreatingFolder && (
            <div className="px-3 py-2">
              <div className="flex items-center gap-2">
                <FolderIcon size={18} className="text-text-tertiary" />
                <input
                  type="text"
                  placeholder="文件夹名称"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateFolder()
                    if (e.key === 'Escape') {
                      setIsCreatingFolder(false)
                      setNewFolderName('')
                    }
                  }}
                  onBlur={handleCreateFolder}
                  autoFocus
                  className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-text-tertiary"
                />
              </div>
            </div>
          )}

          <nav className="space-y-0.5">
            {folderTree.map((folder) => (
              <FolderItem
                key={folder.id}
                folder={folder}
                folders={folders}
                notes={notes}
                viewState={viewState}
                expandedFolders={expandedFolders}
                onToggle={toggleFolder}
                onSelect={(folderId) => {
                  setViewState({ type: 'folder', folderId })
                  setSearchQuery('')
                }}
              />
            ))}
          </nav>
        </div>

        {/* Note List */}
        <div>
          <div className="px-3 py-1.5 text-xs font-medium text-text-tertiary uppercase tracking-wider">
            {viewState.type === 'search'
              ? '搜索结果'
              : viewState.type === 'favorites'
              ? '收藏的笔记'
              : viewState.type === 'trash'
              ? '回收站'
              : viewState.type === 'folder'
              ? '文件夹笔记'
              : '最近笔记'}
          </div>
          <div className="space-y-0.5">
            {filteredNotes.slice(0, 20).map((note) => (
              <NoteListItem
                key={note.id}
                note={note}
                isActive={currentNote?.id === note.id}
                onClick={() => setCurrentNote(note)}
              />
            ))}
            {filteredNotes.length === 0 && (
              <div className="px-3 py-4 text-sm text-text-tertiary text-center">
                {viewState.type === 'search'
                  ? '没有找到匹配的笔记'
                  : '暂无笔记'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-border">
        <button className="flex items-center gap-2 w-full px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-bg-tertiary rounded-lg transition-colors text-sm">
          <Settings size={18} />
          设置
        </button>
      </div>
    </div>
  )
}

interface NavItemProps {
  icon: React.ReactNode
  label: string
  count?: number
  isActive: boolean
  onClick: () => void
}

function NavItem({ icon, label, count, isActive, onClick }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
        isActive
          ? 'bg-accent/10 text-accent font-medium'
          : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
      )}
    >
      {icon}
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            'text-xs px-2 py-0.5 rounded-full',
            isActive ? 'bg-accent/20' : 'bg-bg-tertiary text-text-tertiary'
          )}
        >
          {count}
        </span>
      )}
    </button>
  )
}

interface FolderItemProps {
  folder: Folder
  folders: Folder[]
  notes: Note[]
  viewState: ViewState
  expandedFolders: Set<string>
  onToggle: (folderId: string) => void
  onSelect: (folderId: string) => void
  level?: number
}

function FolderItem({
  folder,
  folders,
  notes,
  viewState,
  expandedFolders,
  onToggle,
  onSelect,
  level = 0,
}: FolderItemProps) {
  const children = folders.filter((f) => f.parentId === folder.id)
  const isExpanded = expandedFolders.has(folder.id)
  const noteCount = notes.filter(
    (n) => n.folderId === folder.id && !n.deletedAt
  ).length
  const isActive = viewState.type === 'folder' && viewState.folderId === folder.id

  return (
    <div>
      <button
        onClick={() => onSelect(folder.id)}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors group',
          isActive
            ? 'bg-accent/10 text-accent font-medium'
            : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
        )}
        style={{ paddingLeft: `${12 + level * 16}px` }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggle(folder.id)
          }}
          className={cn(
            'p-0.5 rounded transition-transform',
            children.length === 0 && 'invisible'
          )}
        >
          {isExpanded ? (
            <ChevronDown size={14} />
          ) : (
            <ChevronRight size={14} />
          )}
        </button>
        <FolderIcon
          size={18}
          className={isActive ? 'text-accent' : 'text-text-tertiary'}
        />
        <span className="flex-1 text-left truncate">{folder.name}</span>
        {noteCount > 0 && (
          <span className="text-xs text-text-tertiary">{noteCount}</span>
        )}
      </button>

      {isExpanded &&
        children.map((child) => (
          <FolderItem
            key={child.id}
            folder={child}
            folders={folders}
            notes={notes}
            viewState={viewState}
            expandedFolders={expandedFolders}
            onToggle={onToggle}
            onSelect={onSelect}
            level={level + 1}
          />
        ))}
    </div>
  )
}

interface NoteListItemProps {
  note: Note
  isActive: boolean
  onClick: () => void
}

function NoteListItem({ note, isActive, onClick }: NoteListItemProps) {
  const title = note.title || '无标题'
  const contentPreview = note.content
    .replace(/<[^>]*>/g, '')
    .slice(0, 60)
    .trim()

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left px-3 py-2.5 rounded-lg transition-colors group',
        isActive
          ? 'bg-accent/10 border-l-2 border-accent'
          : 'hover:bg-bg-tertiary border-l-2 border-transparent'
      )}
    >
      <div className="flex items-start gap-2">
        <FileText
          size={16}
          className={cn(
            'mt-0.5 flex-shrink-0',
            isActive ? 'text-accent' : 'text-text-tertiary'
          )}
        />
        <div className="flex-1 min-w-0">
          <div
            className={cn(
              'font-medium text-sm truncate',
              isActive ? 'text-accent' : 'text-text-primary'
            )}
          >
            {title}
          </div>
          {contentPreview && (
            <div className="text-xs text-text-tertiary truncate mt-0.5">
              {contentPreview}
            </div>
          )}
          <div className="flex items-center gap-2 mt-1.5 text-xs text-text-tertiary">
            <span>{formatRelativeTime(new Date(note.updatedAt))}</span>
            {note.isFavorite && <Star size={12} className="text-warning" />}
          </div>
        </div>
      </div>
    </button>
  )
}

export default Sidebar
