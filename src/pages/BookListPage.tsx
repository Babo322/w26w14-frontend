import { Link } from 'react-router'
import { AlertCircle, BookOpen, Plus, RefreshCw } from 'lucide-react'
import { BookCover } from '@/components/BookCover'
import { StarRating } from '@/components/StarRating'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useBooks } from '@/hooks/useBooks'
import { getApiErrorMessage } from '@/lib/errors'

function BookCardSkeleton() {
  return (
    <Card>
      <CardContent className="flex gap-4">
        <Skeleton className="h-[126px] w-[84px] shrink-0 rounded-md" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-full" />
        </div>
      </CardContent>
    </Card>
  )
}

function SkeletonGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <BookCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function BookListPage() {
  const {
    data: books,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useBooks()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">내 독서 기록</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {books && books.length > 0
              ? `총 ${books.length}권의 도서를 기록하고 있습니다.`
              : '읽은 책과 읽고 싶은 책을 한곳에서 관리해 보세요.'}
          </p>
        </div>

        <Button asChild>
          <Link to="/books/new">
            <Plus aria-hidden="true" />새 도서 등록
          </Link>
        </Button>
      </div>

      {isLoading ? <SkeletonGrid /> : null}

      {!isLoading && isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <CardTitle>목록을 불러오지 못했습니다</CardTitle>
              <p className="max-w-md text-sm text-muted-foreground">
                {getApiErrorMessage(
                  error,
                  '잠시 후 다시 시도해 주세요.',
                )}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw aria-hidden="true" />
              {isFetching ? '다시 불러오는 중...' : '다시 시도'}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && books && books.length === 0 ? (
        <Card className="border-dashed bg-transparent">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <BookOpen className="size-7" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <CardTitle>아직 등록된 도서가 없습니다</CardTitle>
              <p className="text-sm text-muted-foreground">
                첫 번째 도서를 등록하고 독서 기록을 시작해 보세요.
              </p>
            </div>
            <Button asChild>
              <Link to="/books/new">
                <Plus aria-hidden="true" />첫 도서 등록하기
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && !isError && books && books.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <Link
              key={book.id}
              to={`/books/${book.id}`}
              className="group block rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              title={`${book.title} 상세 보기`}
            >
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="flex gap-4">
                  <BookCover
                    src={book.imageUrl}
                    title={book.title}
                    className="h-[126px] w-[84px] shrink-0"
                  />

                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={book.status} />
                      {book.rating ? (
                        <span className="text-xs text-muted-foreground">
                          {book.rating}점
                        </span>
                      ) : null}
                    </div>

                    <h2 className="line-clamp-2 text-sm leading-snug font-semibold group-hover:underline">
                      {book.title}
                    </h2>
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      {book.author}
                    </p>

                    <StarRating
                      rating={book.rating}
                      size="sm"
                      className="py-0.5"
                    />

                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {book.review?.trim() || '아직 리뷰가 없습니다.'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  )
}
