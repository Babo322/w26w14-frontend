# My Reading Log — Frontend

Spring Boot 백엔드(`/api/v1/...`)와 연동하는 개인 독서 기록 관리 CSR 웹 애플리케이션입니다.

## 기술 스택

- **Vite + React 19 + TypeScript** (순수 CSR)
- **React Router v8** (`react-router`) + `ProtectedRoute`
- **Axios** — Bearer 토큰 주입, 401 응답 시 Refresh Token 자동 재발급
- **TanStack Query** — 도서 목록/상세 캐싱 및 CRUD 후 캐시 무효화
- **Zustand** — 인증 토큰/사용자 이메일 관리 (`sessionStorage` 영속화)
- **shadcn/ui + Tailwind CSS v4** — 라이트 모드 단일 테마

## 시작하기

```bash
# 의존성 설치 (pnpm만 사용)
pnpm install

# 환경 변수 준비 (.env.example을 복사해 .env.local 생성)
cp .env.example .env.local

# 개발 서버
pnpm dev

# 프로덕션 빌드 / 미리보기
pnpm build
pnpm preview
```

`.env.local`의 `VITE_API_BASE_URL`을 백엔드 주소로 설정합니다.

```env
VITE_API_BASE_URL=http://localhost:8080
```

## 스크립트

| 명령 | 설명 |
| --- | --- |
| `pnpm dev` | Vite 개발 서버 |
| `pnpm build` | TypeScript 검사 + 프로덕션 빌드 |
| `pnpm preview` | 빌드 결과 미리보기 |
| `pnpm lint` | oxlint 실행 |

## API 연동

| 기능 | Method | Path |
| --- | --- | --- |
| 회원가입 | POST | `/api/v1/auth/signup` |
| 로그인 | POST | `/api/v1/auth/login` |
| 토큰 재발급 | POST | `/api/v1/auth/refresh` |
| 로그아웃 | POST | `/api/v1/auth/logout` |
| 도서 목록 | GET | `/api/v1/books` |
| 도서 등록 | POST | `/api/v1/books` |
| 도서 상세 | GET | `/api/v1/books/{id}` |
| 도서 수정 | PUT | `/api/v1/books/{id}` |
| 도서 삭제 | DELETE | `/api/v1/books/{id}` |

### 인증 흐름

1. 로그인 성공 시 `access_token`, `refresh_token`을 Zustand `useAuthStore`에 저장합니다.
2. 요청 인터셉터가 모든 요청에 `Authorization: Bearer {accessToken}`를 주입합니다.
3. `401 Unauthorized` 응답 시 `POST /api/v1/auth/refresh`로 액세스 토큰을 재발급하고 원래 요청을 재시도합니다. 동시에 발생한 401은 하나의 재발급 요청으로 병합됩니다.
4. 재발급마저 실패하면 인증 상태와 Query 캐시를 초기화하고 `/login`으로 이동합니다.

## 환경별 배포

- **Vercel**: `vercel.json`의 SPA rewrite로 새로고침 시 404를 방지합니다. 환경 변수 `VITE_API_BASE_URL`에 Render 서버 URL을 등록합니다.
- **Render 콜드 스타트**: Axios `timeout`을 60초로 설정했으며, 요청이 3초 이상 지연되면 서버 기상 안내 토스트를 표시합니다.

## 디렉터리 구조

```text
├── vercel.json
├── .env.example
├── .env.local
└── src/
    ├── api/
    │   ├── axiosInstance.ts
    │   ├── authApi.ts
    │   └── bookApi.ts
    ├── components/
    │   ├── ui/                # shadcn/ui 컴포넌트
    │   ├── AuthLayout.tsx
    │   ├── BookCover.tsx
    │   ├── BookForm.tsx
    │   ├── Layout.tsx
    │   ├── ProtectedRoute.tsx
    │   ├── StarRating.tsx
    │   └── StatusBadge.tsx
    ├── constants/book.ts
    ├── hooks/
    │   ├── useAuth.ts
    │   └── useBooks.ts
    ├── lib/
    │   ├── errors.ts
    │   ├── format.ts
    │   ├── queryClient.ts
    │   ├── utils.ts
    │   └── validation.ts
    ├── pages/
    │   ├── LoginPage.tsx
    │   ├── SignupPage.tsx
    │   ├── BookListPage.tsx
    │   ├── BookCreatePage.tsx
    │   ├── BookDetailPage.tsx
    │   └── NotFoundPage.tsx
    ├── store/useAuthStore.ts
    ├── types/api.ts
    ├── App.tsx
    └── main.tsx
```
