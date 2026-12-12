import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { AuthLayout } from '@/components/AuthLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSignup } from '@/hooks/useAuth'
import { getApiErrorMessage } from '@/lib/errors'
import { validateEmail, validatePassword } from '@/lib/validation'

export function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const signupMutation = useSignup()

  const serverError = signupMutation.isError
    ? getApiErrorMessage(
        signupMutation.error,
        '회원가입에 실패했습니다. 입력값을 확인해 주세요.',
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

    if (password !== passwordConfirm) {
      setFormError('비밀번호가 일치하지 않습니다.')
      return
    }

    signupMutation.mutate({ email: email.trim(), password })
  }

  return (
    <AuthLayout
      title="회원가입"
      description="이메일과 6자 이상의 비밀번호로 계정을 만들어 보세요."
      footer={
        <p>
          이미 계정이 있으신가요?{' '}
          <Link
            to="/login"
            className="font-medium text-foreground underline underline-offset-4"
          >
            로그인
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
            autoComplete="new-password"
            aria-invalid={Boolean(formError)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="passwordConfirm">비밀번호 확인</Label>
          <Input
            id="passwordConfirm"
            type="password"
            value={passwordConfirm}
            onChange={(event) => setPasswordConfirm(event.target.value)}
            placeholder="비밀번호를 한 번 더 입력해 주세요"
            autoComplete="new-password"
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
          disabled={signupMutation.isPending}
        >
          {signupMutation.isPending ? '가입 중...' : '회원가입'}
        </Button>
      </form>
    </AuthLayout>
  )
}
