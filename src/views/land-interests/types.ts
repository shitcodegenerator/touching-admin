import type { Member } from '../land-posts/types'

export type HandlingStatus = 'pending' | 'contacting' | 'done' | 'dismissed'

export interface HandlingLog {
  from: HandlingStatus
  to: HandlingStatus
  note?: string
  operator?: { userId?: string; username?: string }
  createdAt: string
}

// 列表 populate 帶出的案件摘要
export interface InterestPostSummary {
  _id: string
  type: string
  city?: string
  district?: string
  section?: string
  publicTitle?: string
  landArea?: number
  landAreaUnit?: string
  priceBudget?: string
  landCondition?: string
  status?: string
  contactName?: string
}

export interface LandInterest {
  _id: string
  landPostId: InterestPostSummary | string | null
  userId: Member | string | null
  name: string
  phone?: string
  lineId?: string
  message: string
  emailSent?: boolean
  emailError?: string
  handlingStatus?: HandlingStatus
  adminNote?: string
  handlingLogs?: HandlingLog[]
  createdAt: string
  updatedAt: string
}

export type StatusCounts = Record<HandlingStatus, number>
