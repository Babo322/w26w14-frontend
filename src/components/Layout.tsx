import { Link, Outlet } from 'react-router'
import { BookMarked, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLogout } from '@/hooks/useAuth'
import { useAuthStore } from '@/store/useAuthStore'

export function Layout() {
  const userEmail = useAuthStore((state) => state.userEmail)
  const logoutMutation = useLogout()

  return (
    <div className="flex min-h-svh flex-col bg-muted/20">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <Link
            to="/"
            className="flex items-center gap-2 font-semibold tracking-tight"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookMarked className="size-4" aria-hidden="true" />
            </span>
            <span>My Reading Log</span>
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {userEmail ? (
              <span
                className="hidden max-w-[220px] truncate text-sm text-muted-foreground sm:inline"
                title={userEmail}
              >
                {userEmail}
              </span>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              <LogOut aria-hidden="true" />
              {logoutMutation.isPending ? '로그아웃 중...' : '로그아웃'}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t bg-background/60 py-4">
        <p className="text-center text-xs text-muted-foreground">
          My Reading Log · 나만의 독서 기록을 남겨 보세요.
        </p>
      </footer>
    </div>
  )
}
