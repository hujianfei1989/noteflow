import { useEffect, useCallback } from 'react'
import { useAppStore } from './stores/useAppStore'
import { Sidebar } from './components/Sidebar'
import { Editor } from './components/Editor'
import { FileText, Plus } from 'lucide-react'

function App() {
  const {
    currentNote,
    notes,
    setCurrentNote,
    createNote,
    updateNote,
    loadInitialData,
  } = useAppStore()

  // Load initial data on mount
  useEffect(() => {
    loadInitialData()
  }, [loadInitialData])

  // Handle note update from editor
  const handleNoteUpdate = useCallback(
    async (content: string, title: string) => {
      if (currentNote) {
        await updateNote(currentNote.id, { content, title })
      }
    },
    [currentNote, updateNote]
  )

  // Handle creating new note
  const handleCreateNote = useCallback(async () => {
    const newNote = await createNote()
    setCurrentNote(newNote)
  }, [createNote, setCurrentNote])

  // Empty state component
  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center h-full bg-bg-primary text-center p-8">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center mb-6 shadow-lg">
        <FileText size={40} className="text-white" />
      </div>
      <h2 className="text-2xl font-semibold text-text-primary mb-2">
        欢迎来到 NoteFlow
      </h2>
      <p className="text-text-secondary max-w-md mb-8">
        开始记录你的想法、计划和创意。点击左侧的「新建笔记」按钮创建你的第一条笔记。
      </p>
      <div className="flex items-center gap-4">
        <button
          onClick={handleCreateNote}
          className="flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-white rounded-lg font-medium transition-colors shadow-sm"
        >
          <Plus size={20} />
          新建笔记
        </button>
      </div>
      {notes.length > 0 && (
        <div className="mt-8 p-4 bg-bg-secondary rounded-lg">
          <p className="text-sm text-text-secondary mb-2">
            你已有 {notes.filter(n => !n.deletedAt).length} 条笔记
          </p>
          <p className="text-xs text-text-tertiary">
            从左侧列表选择一条笔记继续编辑
          </p>
        </div>
      )}
    </div>
  )

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg-primary">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Editor Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {currentNote ? (
          <Editor
            noteId={currentNote.id}
            initialContent={currentNote.content}
            onUpdate={handleNoteUpdate}
          />
        ) : (
          <EmptyState />
        )}
      </main>
    </div>
  )
}

export default App
