import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Highlight from '@tiptap/extension-highlight'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { common, createLowlight } from 'lowlight'
import { useEffect, useCallback } from 'react'
import { useAppStore } from '../stores/useAppStore'
import { debounce, calculateReadTime, extractTitleFromContent } from '../lib/utils'
import {
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Link as LinkIcon,
  Undo,
  Redo,
  MoreHorizontal,
  Trash2,
  Star,
} from 'lucide-react'

const lowlight = createLowlight(common)

interface EditorProps {
  noteId: string
  initialContent: string
  onUpdate: (content: string, title: string) => void
}

export function Editor({ noteId, initialContent, onUpdate }: EditorProps) {
  const { currentNote, updateNote, deleteNote } = useAppStore()

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Placeholder.configure({
        placeholder: '开始输入内容...',
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-accent hover:underline cursor-pointer',
        },
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
        HTMLAttributes: {
          class: 'flex items-start gap-2',
        },
      }),
      Highlight,
      CodeBlockLowlight.configure({
        lowlight,
        HTMLAttributes: {
          class: 'rounded-lg bg-bg-secondary p-4 my-4 font-mono text-sm overflow-x-auto',
        },
      }),
    ],
    content: initialContent,
    autofocus: 'end',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      const title = extractTitleFromContent(html)
      debouncedUpdate(html, title)
    },
  })

  const debouncedUpdate = useCallback(
    debounce((content: string, title: string) => {
      onUpdate(content, title)
    }, 500),
    [onUpdate]
  )

  useEffect(() => {
    if (editor && initialContent !== editor.getHTML()) {
      editor.commands.setContent(initialContent)
    }
  }, [noteId])

  if (!editor) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    )
  }

  const wordCount = editor.storage.characterCount?.characters() || 0
  const readTime = calculateReadTime(editor.getHTML())

  return (
    <div className="flex flex-col h-full bg-bg-primary">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-border bg-bg-secondary/50 flex-wrap">
        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive('bold')}
            title="粗体"
          >
            <Bold size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive('italic')}
            title="斜体"
          >
            <Italic size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            isActive={editor.isActive('strike')}
            title="删除线"
          >
            <Strikethrough size={16} />
          </ToolbarButton>
        </div>

        <div className="w-px h-5 bg-border mx-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            isActive={editor.isActive('heading', { level: 1 })}
            title="标题 1"
          >
            <Heading1 size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            isActive={editor.isActive('heading', { level: 2 })}
            title="标题 2"
          >
            <Heading2 size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            isActive={editor.isActive('heading', { level: 3 })}
            title="标题 3"
          >
            <Heading3 size={16} />
          </ToolbarButton>
        </div>

        <div className="w-px h-5 bg-border mx-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive('bulletList')}
            title="无序列表"
          >
            <List size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive('orderedList')}
            title="有序列表"
          >
            <ListOrdered size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            isActive={editor.isActive('taskList')}
            title="任务列表"
          >
            <CheckSquare size={16} />
          </ToolbarButton>
        </div>

        <div className="w-px h-5 bg-border mx-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            isActive={editor.isActive('blockquote')}
            title="引用"
          >
            <Quote size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            isActive={editor.isActive('codeBlock')}
            title="代码块"
          >
            <Code size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => {
              const url = window.prompt('输入链接地址:')
              if (url) {
                editor.chain().focus().setLink({ href: url }).run()
              }
            }}
            isActive={editor.isActive('link')}
            title="添加链接"
          >
            <LinkIcon size={16} />
          </ToolbarButton>
        </div>

        <div className="w-px h-5 bg-border mx-1" />

        <div className="flex items-center gap-0.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="撤销"
          >
            <Undo size={16} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="重做"
          >
            <Redo size={16} />
          </ToolbarButton>
        </div>

        <div className="flex-1" />

        {/* Note Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => currentNote && updateNote(currentNote.id, { isFavorite: !currentNote.isFavorite })}
            className={`p-1.5 rounded-md transition-colors ${
              currentNote?.isFavorite
                ? 'text-warning bg-warning/10'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
            }`}
            title={currentNote?.isFavorite ? '取消收藏' : '收藏'}
          >
            <Star size={16} fill={currentNote?.isFavorite ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => currentNote && deleteNote(currentNote.id)}
            className="p-1.5 rounded-md text-text-secondary hover:text-error hover:bg-error/10 transition-colors"
            title="删除笔记"
          >
            <Trash2 size={16} />
          </button>
          <button className="p-1.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors">
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto min-h-full">
          <EditorContent
            editor={editor}
            className="prose prose-sm sm:prose-base lg:prose-lg dark:prose-invert focus:outline-none max-w-none"
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-border text-xs text-text-tertiary bg-bg-secondary/50">
        <div className="flex items-center gap-4">
          <span>{wordCount} 字符</span>
          <span>阅读时间约 {readTime} 分钟</span>
        </div>
        <div className="flex items-center gap-4">
          <span>自动保存</span>
          {currentNote && (
            <span>最后编辑: {new Date(currentNote.updatedAt).toLocaleTimeString()}</span>
          )}
        </div>
      </div>
    </div>
  )
}

interface ToolbarButtonProps {
  onClick: () => void
  isActive?: boolean
  disabled?: boolean
  title?: string
  children: React.ReactNode
}

function ToolbarButton({ onClick, isActive, disabled, title, children }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`
        p-1.5 rounded-md transition-colors
        ${isActive ? 'bg-accent text-white' : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      {children}
    </button>
  )
}

export default Editor
