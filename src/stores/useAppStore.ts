import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Note, Folder, Tag, ViewState } from '../types'
import * as db from '../lib/db'

interface AppState {
  // Data
  notes: Note[]
  folders: Folder[]
  tags: Tag[]
  currentNote: Note | null
  viewState: ViewState
  isLoading: boolean

  // Actions
  loadInitialData: () => Promise<void>
  setCurrentNote: (note: Note | null) => void
  setViewState: (view: ViewState) => void
  createNote: (folderId?: string | null) => Promise<Note>
  updateNote: (id: string, changes: Partial<Note>) => Promise<void>
  deleteNote: (id: string) => Promise<void>
  createFolder: (name: string, parentId?: string | null) => Promise<Folder>
  refreshNotes: () => Promise<void>
  refreshFolders: () => Promise<void>
  searchNotes: (query: string) => Promise<Note[]>
}

export const useAppStore = create<AppState>()(
  devtools(
    (set) => ({
      // Initial state
      notes: [],
      folders: [],
      tags: [],
      currentNote: null,
      viewState: { type: 'all' },
      isLoading: false,

      // Load initial data
      loadInitialData: async () => {
        set({ isLoading: true })
        try {
          await db.initializeDefaultData()
          const [notes, folders, tags] = await Promise.all([
            db.getAllNotes(),
            db.getAllFolders(),
            db.getAllTags(),
          ])
          set({ notes, folders, tags, isLoading: false })
        } catch (error) {
          console.error('Failed to load initial data:', error)
          set({ isLoading: false })
        }
      },

      // Set current note
      setCurrentNote: (note) => {
        set({ currentNote: note })
      },

      // Set view state
      setViewState: (viewState) => {
        set({ viewState })
      },

      // Create new note
      createNote: async (folderId = null) => {
        const newNote = await db.createNote({
          title: '',
          content: '<p></p>',
          folderId,
          tags: [],
          deletedAt: null,
          isFavorite: false,
        })
        set((state) => ({
          notes: [newNote, ...state.notes],
          currentNote: newNote,
        }))
        return newNote
      },

      // Update note
      updateNote: async (id, changes) => {
        await db.updateNote(id, changes)
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, ...changes, updatedAt: new Date() } : n
          ),
          currentNote:
            state.currentNote?.id === id
              ? { ...state.currentNote, ...changes, updatedAt: new Date() }
              : state.currentNote,
        }))
      },

      // Delete note (soft delete)
      deleteNote: async (id) => {
        await db.deleteNote(id)
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
          currentNote: state.currentNote?.id === id ? null : state.currentNote,
        }))
      },

      // Create folder
      createFolder: async (name, parentId = null) => {
        const newFolder = await db.createFolder({
          name,
          parentId,
        })
        set((state) => ({
          folders: [...state.folders, newFolder],
        }))
        return newFolder
      },

      // Refresh notes
      refreshNotes: async () => {
        const notes = await db.getAllNotes()
        set({ notes })
      },

      // Refresh folders
      refreshFolders: async () => {
        const folders = await db.getAllFolders()
        set({ folders })
      },

      // Search notes
      searchNotes: async (query) => {
        return db.searchNotes(query)
      },
    }),
    { name: 'NoteFlowStore' }
  )
)
