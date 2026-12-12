import axios from 'axios'
import type { ApiErrorResponse } from '@/types/api'

/** Axios/네트워크 에러를 사용자에게 보여줄 한국어 메시지로 변환한다. */
export function getApiErrorMessage(
  error: unknown,
  fallback = '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
): string {
  if (axios.isAxiosError<ApiErrorResponse | string>(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return '서버 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.'
    }

    if (!error.response) {
      return '서버에 연결할 수 없습니다. 네트워크 상태를 확인해 주세요.'
    }

    const data = error.response.data

    if (typeof data === 'string' && data.trim().length > 0) {
      return data
    }

    if (data && typeof data === 'object') {
      if (data.message) return data.message
      if (data.error) return data.error
    }

    if (error.response.status === 401) {
      return '인증 정보가 올바르지 않습니다. 다시 로그인해 주세요.'
    }

    if (error.response.status === 403) {
      return '이 작업을 수행할 권한이 없습니다.'
    }

    if (error.response.status === 404) {
      return '요청한 정보를 찾을 수 없습니다.'
    }

    return fallback
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
