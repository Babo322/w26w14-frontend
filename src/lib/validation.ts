export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MIN_PASSWORD_LENGTH = 6

export function validateEmail(email: string): string | null {
  if (!email.trim()) {
    return '이메일을 입력해 주세요.'
  }

  if (!EMAIL_PATTERN.test(email.trim())) {
    return '올바른 이메일 주소를 입력해 주세요.'
  }

  return null
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return '비밀번호를 입력해 주세요.'
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 합니다.`
  }

  return null
}
