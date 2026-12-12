import { axiosInstance } from './axiosInstance'
import type {
  AuthRequest,
  RefreshTokenRequest,
  SupabaseTokenResponse,
} from '@/types/api'

/** POST /api/v1/auth/signup */
export async function signup(payload: AuthRequest): Promise<void> {
  await axiosInstance.post('/api/v1/auth/signup', payload)
}

/** POST /api/v1/auth/login */
export async function login(
  payload: AuthRequest,
): Promise<SupabaseTokenResponse> {
  const { data } = await axiosInstance.post<SupabaseTokenResponse>(
    '/api/v1/auth/login',
    payload,
  )

  return data
}

/** POST /api/v1/auth/refresh */
export async function refresh(
  payload: RefreshTokenRequest,
): Promise<SupabaseTokenResponse> {
  const { data } = await axiosInstance.post<SupabaseTokenResponse>(
    '/api/v1/auth/refresh',
    payload,
  )

  return data
}

/** POST /api/v1/auth/logout */
export async function logout(): Promise<void> {
  await axiosInstance.post('/api/v1/auth/logout')
}
