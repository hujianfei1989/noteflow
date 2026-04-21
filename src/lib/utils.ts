import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  if (hours < 24) return `${hours} 小时前`
  if (days < 7) return `${days} 天前`
  return formatDate(date)
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function extractTitleFromContent(content: string): string {
  // Remove HTML tags
  const plainText = content.replace(/\u003c[^\u003e]*\u003e/g, '')
  // Get first line or first 50 chars
  const firstLine = plainText.split('\n')[0].trim()
  return truncate(firstLine, 50) || '无标题'
}

export function calculateReadTime(content: string): number {
  const words = content.replace(/\u003c[^\u003e]*\u003e/g, '').length
  // Average reading speed: 400 chars per minute for Chinese
  return Math.max(1, Math.ceil(words / 400))
}

export function debounce<T extends (...args: string[]) => void>(
  fn: T,
  delay: number
): (content: string, title: string) => void {
  let timeoutId: ReturnType<typeof setTimeout>
  return (content: string, title: string) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(content, title), delay)
  }
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}
