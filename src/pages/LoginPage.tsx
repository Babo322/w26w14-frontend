import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { AuthLayout } from '@/components/AuthLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLogin } from '@/hooks/useAuth'
import { getApiErrorMessage } from '@/lib/errors'
import { validateEmail, validatePassword } from '@/lib/validation'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(() => {
    try {
      if (sessionStorage.getItem('my-reading-log-auth-expired') === '1') {
        return '로그인 세션이 만료되었습니다. 다시 로그인해 주세요.'
      }
    } catch {
      // sessionStorage 접근이 불가능한 환경은 무시한다.
    }

    return null
  })
  const loginMutation = useLogin()

  useEffect(() => {
    try {
      sessionStorage.removeItem('my-reading-log-auth-expired')
    } catch {
      // sessionStorage 접근이 불가능한 환경은 무시한다.
    }
  }, [])

  const serverError = loginMutation.isError
    ? getApiErrorMessage(
        loginMutation.error,
        '로그인에 실패했습니다. 이메일과 비밀번호를 확인해 주세요.',
      )
    : null
  const errorMessage = formError ?? serverError

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const emailError = validateEmail(email)
    if (emailError) {
      setFormError(emailError)
      return
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      setFormError(passwordError)
      return
    }

    loginMutation.mutate({ email: email.trim(), password })
  }

  return (
    <AuthLayout
      title="로그인"
      description="나만의 독서 기록을 이어서 관리해 보세요."
      footer={
        <p>
          아직 계정이 없으신가요?{' '}
          <Link
            to="/signup"
            className="font-medium text-foreground underline underline-offset-4"
          >
            회원가입
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">이메일</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            autoFocus
            aria-invalid={Boolean(formError)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">비밀번호</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="6자 이상"
            autoComplete="current-password"
            aria-invalid={Boolean(formError)}
          />
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {errorMessage}
          </p>
        ) : null}

        <Button
          type="submit"
          className="w-full"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? '로그인 중...' : '로그인'}
        </Button>
      </form>
    </AuthLayout>
  )
}
