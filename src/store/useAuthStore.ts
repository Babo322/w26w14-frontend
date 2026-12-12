import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  userEmail: string | null
  isAuthenticated: boolean
  /** 로그인 직후 토큰과 사용자 이메일을 함께 저장한다. */
  setAuth: (payload: {
    accessToken: string
    refreshToken: string
    userEmail: string
  }) => void
  /** 토큰 자동 재발급 시 액세스/리프레시 토큰만 갱신한다. */
  setTokens: (payload: { accessToken: string; refreshToken: string }) => void
  /** 인증 상태를 완전히 초기화한다. */
  clearAuth: () => void
}

const initialState = {
  accessToken: null,
  refreshToken: null,
  userEmail: null,
  isAuthenticated: false,
} satisfies Pick<
  AuthState,
  'accessToken' | 'refreshToken' | 'userEmail' | 'isAuthenticated'
>

/**
 * 인증 상태 스토어.
 * XSS 노출 면적을 줄이기 위해 탭 세션 동안만 유지되는 sessionStorage를 사용한다.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      setAuth: ({ accessToken, refreshToken, userEmail }) =>
        set({
          accessToken,
          refreshToken,
          userEmail,
          isAuthenticated: true,
        }),
      setTokens: ({ accessToken, refreshToken }) =>
        set({
          accessToken,
          refreshToken,
          isAuthenticated: true,
        }),
      clearAuth: () => set({ ...initialState }),
    }),
    {
      name: 'my-reading-log-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        userEmail: state.userEmail,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
