import type { BookStatus } from '@/types/api'

export const BOOK_STATUS_LABELS: Record<BookStatus, string> = {
  BEFORE: '읽기 전',
  READING: '읽는 중',
  COMPLETED: '완독',
}

export const BOOK_STATUS_OPTIONS: Array<{
  value: BookStatus
  label: string
}> = [
  { value: 'BEFORE', label: BOOK_STATUS_LABELS.BEFORE },
  { value: 'READING', label: BOOK_STATUS_LABELS.READING },
  { value: 'COMPLETED', label: BOOK_STATUS_LABELS.COMPLETED },
]

export const BOOK_STATUS_BADGE_CLASS: Record<BookStatus, string> = {
  BEFORE: 'bg-slate-100 text-slate-600',
  READING: 'bg-sky-100 text-sky-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
}
