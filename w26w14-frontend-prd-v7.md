
# React 독서 기록 관리 앱 (My Reading Log) PRD

## 1. 프로젝트 개요 및 기술 스택
* **목표**: Spring Boot 백엔드 API(`/api/v1/...`)와 통신하여 개인별 독서 기록을 관리(조회, 등록, 수정, 삭제)하고 책 표지 이미지를 표시하는 CSR 웹 애플리케이션 구축
* **패키지 매니저 규칙 (필수)**: 모든 패키지 설치, CLI 실행, 빌드 스크립트는 반드시 **`pnpm`** 및 **`pnpm dlx`**만 사용한다. (`npm`, `npx`, `yarn` 사용 금지)

| 영역 | 기술 스택 | 비고 |
| :--- | :--- | :--- |
| **패키지 매니저** | `pnpm`, `pnpm dlx` | `pnpm install`, `pnpm add`, `pnpm dlx shadcn@latest add ...` |
| **빌드 / 렌더링** | Vite + React (TypeScript) | 순수 **CSR (Client-Side Rendering)** 아키텍처 |
| **라우팅** | React Router v8 (`react-router`) | 보호된 라우트(`ProtectedRoute`) 적용 |
| **HTTP 클라이언트** | Axios (`axios`) | 요청(`Bearer` 토큰)/응답(`401` 자동 재발급) 인터셉터 고정 |
| **서버 상태 관리** | TanStack Query (`@tanstack/react-query`) | 도서 목록·상세 캐싱 및 등록·수정·삭제 후 캐시 무효화 |
| **클라이언트 상태** | Zustand (`zustand`) | 인증 토큰(`accessToken`, `refreshToken`) 및 사용자 이메일 관리 |
| **UI 컴포넌트** | shadcn/ui + Tailwind CSS | 라이트 모드 기본 단일 테마 (다크 모드 미적용) |
| **배포 환경** | Vercel (프론트) / Render (백엔드) | `vercel.json` SPA 리라이트 및 `VITE_API_BASE_URL` 환경 변수 분리 |

---

## 2. 화면 구성 (Routes)
* 미인증 사용자가 `/`, `/books/*` 경로 접근 시 `/login`으로 리다이렉트한다.

| 경로 | 화면명 | 접근 권한 | 주요 기능 |
| :--- | :--- | :--- | :--- |
| `/login` | 로그인 | 비회원 | 이메일/비밀번호 로그인, 회원가입 페이지 이동 |
| `/signup` | 회원가입 | 비회원 | 이메일/비밀번호(6자 이상) 회원가입 후 로그인 이동 |
| `/` | 독서 기록 목록 | 회원 전용 | 내 도서 카드 목록 조회, 새 도서 등록 버튼, 로그아웃 버튼 |
| `/books/new` | 도서 등록 | 회원 전용 | 도서 제목, 저자, 출판사, 카테고리, 평점, 독서 상태, 리뷰, 이미지 URL 입력 및 등록 |
| `/books/:id` | 도서 상세 / 수정 | 회원 전용 | 도서 정보·리뷰 확인, 책 표지 이미지 표시, 수정 모드 전환 및 삭제 |

---

## 3. 핵심 유즈케이스 (Use Cases)

### UC-01. 회원가입 및 로그인
* **액터**: 미인증 사용자
* **기본 흐름**:
  1. 사용자가 `/signup`에서 이메일과 비밀번호(6자 이상)를 입력하고 제출하면 Axios로 `POST /api/v1/auth/signup`을 호출한다.
  2. 가입 성공 시 안내 토스트(`Toast`)를 띄우고 `/login`으로 이동한다.
  3. `/login`에서 로그인을 제출하면 Axios로 `POST /api/v1/auth/login`을 호출하고, 응답받은 `access_token`, `refresh_token`을 Zustand `useAuthStore`에 저장한 뒤 `/`로 이동한다.
* **예외 흐름**:
  * 입력값 유효성 실패 또는 `400`/`401` 응답 시 폼 하단 또는 토스트로 에러 메시지를 표시한다.

### UC-02. 토큰 자동 재발급 및 로그아웃
* **액터**: 인증된 사용자
* **기본 흐름**:
  1. 모든 인증 API 요청 시 Axios 요청 인터셉터가 `Authorization: Bearer {accessToken}` 헤더를 자동 주입한다.
  2. API 응답이 `401 Unauthorized`이면 Axios 응답 인터셉터가 `POST /api/v1/auth/refresh`에 `refreshToken`을 담아 재발급을 요청하고, 갱신된 토큰으로 원래 요청을 재시도한다.
  3. 사용자가 헤더의 로그아웃 버튼을 클릭하면 `POST /api/v1/auth/logout`을 호출하고, Zustand 스토어와 TanStack Query 캐시를 초기화한 뒤 `/login`으로 이동한다.
* **예외 흐름**:
  * 토큰 재발급(`refresh`)마저 실패하면 즉시 인증 상태를 비우고 `/login`으로 강제 이동한다.

### UC-03. 독서 기록 전체 목록 조회
* **액터**: 인증된 사용자
* **기본 흐름**:
  1. `/` 진입 시 TanStack Query(`useQuery`)와 Axios(`GET /api/v1/books`)로 내 독서 기록 목록을 불러온다.
  2. 로딩 중에는 `shadcn/ui`의 `Skeleton` 카드를 표시한다.
  3. 카드 목록에 책 표지, 도서 제목, 저자, 독서 상태, 별점(`1~5`), 리뷰 미리보기를 렌더링한다.
* **예외 흐름**:
  * 등록된 도서가 없으면 빈 상태 안내 문구와 첫 도서 등록 버튼을 표시한다.

### UC-04. 새 도서 등록
* **액터**: 인증된 사용자
* **기본 흐름**:
  1. `/books/new`에서 `title`(필수), `author`(필수), `publisher`(선택), `category`(선택), `status`(선택, 기본값 `BEFORE`), `rating`(선택, 1~5 정수), `review`(선택), `imageUrl`(선택)을 입력한다.
  2. 제출 시 `useMutation`과 Axios(`POST /api/v1/books`)를 호출한다.
  3. 성공 시 `['books']` 쿼리 캐시를 무효화(`invalidateQueries`)하고 `/`로 이동한다.

### UC-05. 도서 상세 조회, 수정 및 삭제
* **액터**: 인증된 사용자
* **기본 흐름**:
  1. `/books/:id` 진입 시 `useQuery`와 Axios(`GET /api/v1/books/{id}`)로 도서 상세 정보를 조회한다.
  2. 상세 화면에서 책 표지 이미지, 제목, 저자, 출판사, 카테고리, 독서 상태, 평점, 리뷰를 확인할 수 있다.
  3. **수정**: 수정 버튼 클릭 시 입력 폼으로 전환되며, 저장 시 `PUT /api/v1/books/{id}` 호출 후 상세 및 목록 캐시를 무효화한다.
  4. **삭제**: 삭제 버튼 클릭 시 `shadcn/ui`의 `AlertDialog`로 재확인한 뒤 `DELETE /api/v1/books/{id}`를 호출하고 `/`로 이동한다.

---

## 4. 백엔드 API 및 TypeScript 모델 명세
* **Base URL**: `import.meta.env.VITE_API_BASE_URL` (로컬: `http://localhost:8080`, 운영: Render URL)

```typescript
export interface AuthRequest {
  email: string;
  password: string; // 최소 6자 이상
}

export interface SupabaseTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface BookResponse {
  id: string;           // uuid
  createdAt: string;    // ISO date-time
  userId: string;       // uuid
  title: string;
  author: string;
  publisher: string | null;
  category: string | null;
  status: 'BEFORE' | 'READING' | 'COMPLETED';
  rating: number | null; // 1 ~ 5
  review: string | null;
  imageUrl: string | null;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  publisher?: string;
  category?: string;
  status?: 'BEFORE' | 'READING' | 'COMPLETED';
  rating?: number;      // 1 ~ 5
  review?: string;
  imageUrl?: string;
}

export interface UpdateBookRequest {
  title: string;
  author: string;
  publisher?: string;
  category?: string;
  status: 'BEFORE' | 'READING' | 'COMPLETED';
  rating?: number;      // 1 ~ 5
  review?: string;
  imageUrl?: string;
}
```

---

## 5. 권장 디렉터리 구조

```text
├── vercel.json                  # Vercel SPA 새로고침 404 방지 설정
├── .env.example                 # VITE_API_BASE_URL 템플릿
├── .env.local                   # 로컬 환경 변수 (Git 제외)
└── src/
    ├── api/
    │   ├── axiosInstance.ts     # Axios 인스턴스 및 토큰/401 인터셉터
    │   ├── authApi.ts           # login, signup, refresh, logout
    │   └── bookApi.ts           # getBooks, getBook, createBook, updateBook, deleteBook
    ├── components/
    │   ├── ui/                  # pnpm dlx shadcn@latest add 로 설치된 컴포넌트
    │   ├── Layout.tsx           # 상단 헤더(로고, 사용자 이메일, 로그아웃)
    │   └── ProtectedRoute.tsx   # 인증 여부 가드
    ├── hooks/
    │   └── useBooks.ts          # TanStack Query useQuery / useMutation 훅
    ├── pages/
    │   ├── LoginPage.tsx
    │   ├── SignupPage.tsx
    │   ├── BookListPage.tsx
    │   ├── BookCreatePage.tsx
    │   └── BookDetailPage.tsx   # 상세 보기 + 수정/삭제
    ├── store/
    │   └── useAuthStore.ts      # Zustand 인증 상태 관리
    ├── types/
    │   └── api.ts               # API 요청/응답 TypeScript 인터페이스
    ├── App.tsx                  # QueryClientProvider 및 React Router v8 라우터 설정
    └── main.tsx

---

## 6. 배포 및 환경 설정 (Vercel + Render)

1. **환경 변수 (`VITE_API_BASE_URL`)**
   * 로컬 `.env.local`: `VITE_API_BASE_URL=http://localhost:8080`
   * Vercel 환경 변수: Render 배포 서버 URL (`https://<서비스명>.onrender.com`) 등록

2. **Vercel SPA 라우팅 (`vercel.json`)**
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/" }
     ]
   }
   ```

3. **Render 무료 플랜 콜드 스타트(Cold Start) 대응**
   * `axiosInstance`의 `timeout`을 `60000`(60초)으로 설정한다.
   * 첫 요청이 3초 이상 지연될 경우 사용자에게 *"백엔드 서버를 깨우는 중입니다. 최대 1분 정도 소요될 수 있습니다..."* 안내 메시지를 표시한다.

4. **보안 참고 사항**
   * 초기 구현에서는 Zustand 상태(`sessionStorage` 또는 메모리)로 토큰을 관리하며, 추후 보안 고도화 시 XSS 방어를 위해 백엔드 `HttpOnly` 쿠키 방식으로 전환한다.
