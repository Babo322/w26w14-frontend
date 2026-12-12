import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { login, logout as logoutApi, signup } from '@/api/authApi'
import { useAuthStore } from '@/store/useAuthStore'
import type { AuthRequest } from '@/types/api'

/** 로그인 성공 시 토큰/이메일을 Zustand에 저장하고 목록으로 이동한다. */
export function useLogin() {
  const setAuth = useAuthStore((state) => state.setAuth)
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (payload: AuthRequest) => login(payload),
    onSuccess: (data, variables) => {
      setAuth({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        userEmail: variables.email,
      })
      toast.success('로그인되었습니다.')
      navigate('/', { replace: true })
    },
  })
}

/** 회원가입 성공 시 안내 토스트를 띄우고 로그인 페이지로 이동한다. */
export function useSignup() {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (payload: AuthRequest) => signup(payload),
    onSuccess: () => {
      toast.success('회원가입이 완료되었습니다. 로그인해 주세요.')
      navigate('/login', { replace: true })
    },
  })
}

/** 서버 로그아웃을 시도한 뒤 로컬 인증 상태와 쿼리 캐시를 초기화한다. */
export function useLogout() {
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async () => {
      try {
        await logoutApi()
      } catch {
        // 서버 로그아웃이 실패해도 클라이언트 세션은 반드시 정리한다.
      }
    },
    onSettled: () => {
      clearAuth()
      queryClient.clear()
      toast.success('로그아웃되었습니다.')
      navigate('/login', { replace: true })
    },
  })
}
