import Dexie, { type Table } from 'dexie'
import type { Note, Folder, Tag, Link } from '../types'

export class NoteFlowDB extends Dexie {
  notes!: Table<Note, string>
  folders!: Table<Folder, string>
  tags!: Table<Tag, string>
  links!: Table<Link, string>

  constructor() {
    super('NoteFlowDB')
    this.version(1).stores({
      notes: 'id, folderId, createdAt, updatedAt, deletedAt, isFavorite, *tags',
      folders: 'id, parentId, createdAt, updatedAt',
      tags: 'id, name, createdAt',
      links: 'id, sourceNoteId, targetNoteId, createdAt',
    })
  }
}

export const db = new NoteFlowDB()

// Note operations
export async function getAllNotes(): Promise<Note[]> {
  const allNotes = await db.notes.toArray()
  return allNotes
    .filter(note => note.deletedAt === null)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

export async function getNoteById(id: string): Promise<Note | undefined> {
  return db.notes.get(id)
}

export async function getNotesByFolder(folderId: string | null): Promise<Note[]> {
  const allNotes = await db.notes.toArray()
  return allNotes
    .filter(note => note.folderId === folderId && note.deletedAt === null)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

export async function getFavoriteNotes(): Promise<Note[]> {
  const allNotes = await db.notes.toArray()
  return allNotes
    .filter(note => note.isFavorite && note.deletedAt === null)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

export async function getDeletedNotes(): Promise<Note[]> {
  const allNotes = await db.notes.toArray()
  return allNotes
    .filter(note => note.deletedAt !== null)
    .sort((a, b) => new Date(b.deletedAt!).getTime() - new Date(a.deletedAt!).getTime())
}

export async function createNote(note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Promise<Note> {
  const now = new Date()
  const newNote: Note = {
    ...note,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: now,
    updatedAt: now,
  }
  await db.notes.add(newNote)
  return newNote
}

export async function updateNote(id: string, changes: Partial<Note>): Promise<void> {
  await db.notes.update(id, {
    ...changes,
    updatedAt: new Date(),
  })
}

export async function deleteNote(id: string): Promise<void> {
  await db.notes.update(id, { deletedAt: new Date() })
}

export async function restoreNote(id: string): Promise<void> {
  await db.notes.update(id, { deletedAt: null })
}

export async function permanentlyDeleteNote(id: string): Promise<void> {
  await db.notes.delete(id)
}

// Folder operations
export async function getAllFolders(): Promise<Folder[]> {
  return db.folders.reverse().sortBy('createdAt')
}

export async function getFoldersByParent(parentId: string | null): Promise<Folder[]> {
  return db.folders.where({ parentId }).reverse().sortBy('createdAt')
}

export async function createFolder(folder: Omit<Folder, 'id' | 'createdAt' | 'updatedAt'>): Promise<Folder> {
  const now = new Date()
  const newFolder: Folder = {
    ...folder,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: now,
    updatedAt: now,
  }
  await db.folders.add(newFolder)
  return newFolder
}

export async function updateFolder(id: string, changes: Partial<Folder>): Promise<void> {
  await db.folders.update(id, {
    ...changes,
    updatedAt: new Date(),
  })
}

export async function deleteFolder(id: string): Promise<void> {
  // Move all notes in this folder to root
  await db.notes.where('folderId').equals(id).modify({ folderId: null })
  // Delete sub-folders recursively
  const subFolders = await getFoldersByParent(id)
  for (const sub of subFolders) {
    await deleteFolder(sub.id)
  }
  await db.folders.delete(id)
}

// Tag operations
export async function getAllTags(): Promise<Tag[]> {
  return db.tags.reverse().sortBy('createdAt')
}

export async function createTag(tag: Omit<Tag, 'id' | 'createdAt'>): Promise<Tag> {
  const newTag: Tag = {
    ...tag,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date(),
  }
  await db.tags.add(newTag)
  return newTag
}

export async function updateTag(id: string, changes: Partial<Tag>): Promise<void> {
  await db.tags.update(id, changes)
}

export async function deleteTag(id: string): Promise<void> {
  // Remove tag from all notes
  await db.notes.where('tags').equals(id).modify(note => {
    note.tags = note.tags.filter(t => t !== id)
  })
  await db.tags.delete(id)
}

// Search
export async function searchNotes(query: string): Promise<Note[]> {
  const lowerQuery = query.toLowerCase()
  const allNotes = await getAllNotes()
  return allNotes.filter(note =>
    note.title.toLowerCase().includes(lowerQuery) ||
    note.content.toLowerCase().includes(lowerQuery)
  )
}

// Initialize with default data
export async function initializeDefaultData(): Promise<void> {
  const folderCount = await db.folders.count()
  const noteCount = await db.notes.count()

  if (folderCount === 0 && noteCount === 0) {
    // Create default folder
    const inboxFolder = await createFolder({
      name: '收件箱',
      parentId: null,
      color: '#6366f1',
    })

    // Create welcome note
    await createNote({
      title: '欢迎使用 NoteFlow',
      content: `
<h1>欢迎使用 NoteFlow</h1>
<p>NoteFlow 是一款为你打造的智能笔记应用，让知识管理变得简单而愉悦。</p>

<h2>快速开始</h2>
<ul>
  <li>点击左侧的「新建笔记」按钮创建你的第一条笔记</li>
  <li>使用文件夹整理你的笔记</li>
  <li>输入 <code>[[</code> 创建笔记链接</li>
  <li>使用 <code>/</code> 命令快速插入各种内容</li>
</ul>

<h2>快捷键</h2>
<ul>
  <li><kbd>Ctrl/Cmd + N</kbd> - 新建笔记</li>
  <li><kbd>Ctrl/Cmd + K</kbd> - 快速搜索</li>
  <li><kbd>Ctrl/Cmd + S</kbd> - 保存</li>
  <li><kbd>Ctrl/Cmd + /</kbd> - 命令面板</li>
</ul>

<h2>探索更多</h2>
<p>开始记录你的想法、计划和创意吧！</p>
`,
      folderId: inboxFolder.id,
      tags: [],
      deletedAt: null,
      isFavorite: true,
    })

    // Create another sample note
    await createNote({
      title: 'NoteFlow 功能介绍',
      content: `
<h2>核心功能</h2>
<ul data-type="taskList">
  <li><label><input type="checkbox" checked> 块级编辑器 - 灵活的块式内容组织</label></li>
  <li><label><input type="checkbox" checked> 双向链接 - 构建知识网络</label></li>
  <li><label><input type="checkbox" checked> 文件夹管理 - 自由组织笔记</label></li>
  <li><label><input type="checkbox"> AI 助手 - 智能写作辅助</label></li>
  <li><label><input type="checkbox"> 全文搜索 - 快速找到所需</label></li>
</ul>

<h2>编辑器特性</h2>
<p>支持 Markdown 语法、代码高亮、数学公式、表格等多种格式。</p>
`,
      folderId: inboxFolder.id,
      tags: [],
      deletedAt: null,
      isFavorite: false,
    })
  }
}
