/**
 * 백엔드 Book API 명세와 1:1로 대응하는 TypeScript 모델.
 */

export type BookStatus = 'BEFORE' | 'READING' | 'COMPLETED'

export interface AuthRequest {
  email: string
  /** 최소 6자 이상 */
  password: string
}

export interface SupabaseTokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface BookResponse {
  /** uuid */
  id: string
  /** ISO date-time */
  createdAt: string
  /** uuid */
  userId: string
  title: string
  author: string
  publisher: string | null
  category: string | null
  status: BookStatus
  /** 1 ~ 5 */
  rating: number | null
  review: string | null
  imageUrl: string | null
}

export interface CreateBookRequest {
  title: string
  author: string
  publisher?: string
  category?: string
  status?: BookStatus
  /** 1 ~ 5 */
  rating?: number
  review?: string
  imageUrl?: string
}

export interface UpdateBookRequest {
  title: string
  author: string
  publisher?: string
  category?: string
  status: BookStatus
  /** 1 ~ 5 */
  rating?: number
  review?: string
  imageUrl?: string
}

/** 백엔드(Spring Boot) 에러 응답의 공통 형태 */
export interface ApiErrorResponse {
  timestamp?: string
  status?: number
  error?: string
  message?: string
  path?: string
}
