import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios'
import { toast } from 'sonner'
import { queryClient } from '@/lib/queryClient'
import { useAuthStore } from '@/store/useAuthStore'
import type {
  RefreshTokenRequest,
  SupabaseTokenResponse,
} from '@/types/api'

/** Render 콜드 스타트를 고려한 API 주소/타임아웃 설정 */
const configuredBaseUrl =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export const API_BASE_URL = configuredBaseUrl.replace(/\/+$/, '')
export const REQUEST_TIMEOUT = 60_000

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
})

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

const AUTH_ENDPOINTS = [
  '/api/v1/auth/login',
  '/api/v1/auth/signup',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
]

/* -------------------------------------------------------------------------- */
/*  Render 무료 플랜 콜드 스타트 안내 (3초 이상 지연 시)                        */
/* -------------------------------------------------------------------------- */

const COLD_START_TOAST_ID = 'server-cold-start'
const COLD_START_DELAY_MS = 3_000

let activeRequestCount = 0
let coldStartTimer: ReturnType<typeof setTimeout> | null = null

function beginRequest(): void {
  activeRequestCount += 1

  if (activeRequestCount !== 1 || coldStartTimer !== null) {
    return
  }

  coldStartTimer = setTimeout(() => {
    coldStartTimer = null
    toast.info(
      '백엔드 서버를 깨우는 중입니다. 최대 1분 정도 소요될 수 있습니다...',
      { id: COLD_START_TOAST_ID, duration: Infinity },
    )
  }, COLD_START_DELAY_MS)
}

function finishRequest(): void {
  activeRequestCount = Math.max(0, activeRequestCount - 1)

  if (activeRequestCount > 0) {
    return
  }

  if (coldStartTimer !== null) {
    clearTimeout(coldStartTimer)
    coldStartTimer = null
  }

  toast.dismiss(COLD_START_TOAST_ID)
}

/* -------------------------------------------------------------------------- */
/*  요청 인터셉터: Bearer 액세스 토큰 자동 주입                                  */
/* -------------------------------------------------------------------------- */

axiosInstance.interceptors.request.use(
  (config) => {
    beginRequest()

    const accessToken = useAuthStore.getState().accessToken

    if (accessToken) {
      config.headers.set('Authorization', `Bearer ${accessToken}`)
    }

    return config
  },
  (error: unknown) => {
    finishRequest()
    return Promise.reject(error)
  },
)

/* -------------------------------------------------------------------------- */
/*  401 응답 시 리프레시 토큰으로 액세스 토큰 자동 재발급 (동시 요청 병합)       */
/* -------------------------------------------------------------------------- */

let refreshPromise: Promise<string> | null = null

async function requestNewAccessToken(refreshToken: string): Promise<string> {
  if (!refreshPromise) {
    const body: RefreshTokenRequest = { refreshToken }

    refreshPromise = axios
      .post<SupabaseTokenResponse>(
        `${API_BASE_URL}/api/v1/auth/refresh`,
        body,
        { timeout: REQUEST_TIMEOUT },
      )
      .then(({ data }) => {
        useAuthStore.getState().setTokens({
          accessToken: data.access_token,
          refreshToken: data.refresh_token ?? refreshToken,
        })

        return data.access_token
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

function resetAuthentication(): void {
  useAuthStore.getState().clearAuth()
  queryClient.clear()

  toast.error('로그인 세션이 만료되었습니다. 다시 로그인해 주세요.', {
    id: 'auth-session-expired',
  })

  if (
    typeof window !== 'undefined' &&
    window.location.pathname !== '/login' &&
    window.location.pathname !== '/signup'
  ) {
    try {
      sessionStorage.setItem('my-reading-log-auth-expired', '1')
    } catch {
      // sessionStorage를 사용할 수 없는 환경은 무시한다.
    }
    window.location.replace('/login')
  }
}

axiosInstance.interceptors.response.use(
  (response) => {
    finishRequest()
    return response
  },
  async (error: AxiosError) => {
    finishRequest()

    const originalRequest = error.config as
      | RetryableRequestConfig
      | undefined
    const status = error.response?.status

    if (!originalRequest || status !== 401) {
      return Promise.reject(error)
    }

    const requestUrl = originalRequest.url ?? ''

    // 인증 API 자체의 401은 재발급 대상에서 제외한다. (무한 루프 방지)
    if (AUTH_ENDPOINTS.some((endpoint) => requestUrl.includes(endpoint))) {
      return Promise.reject(error)
    }

    // 이미 재시도한 요청이 다시 401이면 세션을 정리한다.
    if (originalRequest._retry) {
      resetAuthentication()
      return Promise.reject(error)
    }

    originalRequest._retry = true

    const { refreshToken } = useAuthStore.getState()

    if (!refreshToken) {
      resetAuthentication()
      return Promise.reject(error)
    }

    try {
      const newAccessToken = await requestNewAccessToken(refreshToken)

      originalRequest.headers.set(
        'Authorization',
        `Bearer ${newAccessToken}`,
      )

      return axiosInstance(originalRequest)
    } catch (refreshError) {
      // 재발급 실패 → 즉시 인증 상태 초기화 후 로그인 페이지로 이동
      resetAuthentication()
      return Promise.reject(refreshError)
    }
  },
)
