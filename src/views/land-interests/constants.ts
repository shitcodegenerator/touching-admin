import type { HandlingStatus } from './types'

// 與後端 src/utils/landPostInterestAdmin.js 的 HANDLING_STATUSES 對應
export const handlingStatusOptions: { value: HandlingStatus; label: string; tag: 'danger' | 'warning' | 'success' | 'info' }[] = [
  { value: 'pending', label: '待處理', tag: 'danger' },
  { value: 'contacting', label: '聯繫中', tag: 'warning' },
  { value: 'done', label: '已完成', tag: 'success' },
  { value: 'dismissed', label: '不處理', tag: 'info' },
]

export const handlingStatusMap = Object.fromEntries(
  handlingStatusOptions.map((o) => [o.value, o]),
) as Record<HandlingStatus, (typeof handlingStatusOptions)[number]>

export const MAX_NOTE_LENGTH = 500
export const PAGE_SIZE = 20
