import { useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  AlertCircle,
  ArrowLeft,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { BookCover } from '@/components/BookCover'
import { BookForm } from '@/components/BookForm'
import { StarRating } from '@/components/StarRating'
import { StatusBadge } from '@/components/StatusBadge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useBook, useDeleteBook, useUpdateBook } from '@/hooks/useBooks'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDate, formatRating } from '@/lib/format'

function DetailSkeleton() {
  return (
    <Card>
      <CardContent className="grid gap-6 p-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <Skeleton className="mx-auto aspect-[2/3] w-full max-w-[220px] rounded-md" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-px w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </CardContent>
    </Card>
  )
}

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: book, isLoading, isError, error, refetch, isFetching } =
    useBook(id)
  const updateBookMutation = useUpdateBook()
  const deleteBookMutation = useDeleteBook()
  const [isEditing, setIsEditing] = useState(false)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-24" />
        <DetailSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h1 className="font-semibold">도서 정보를 불러오지 못했습니다</h1>
            <p className="max-w-md text-sm text-muted-foreground">
              {getApiErrorMessage(error, '잠시 후 다시 시도해 주세요.')}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw aria-hidden="true" />
              {isFetching ? '다시 불러오는 중...' : '다시 시도'}
            </Button>
            <Button asChild>
              <Link to="/">목록으로</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!book) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="space-y-1">
            <h1 className="font-semibold">도서를 찾을 수 없습니다</h1>
            <p className="text-sm text-muted-foreground">
              이미 삭제되었거나 존재하지 않는 도서입니다.
            </p>
          </div>
          <Button asChild>
            <Link to="/">목록으로 돌아가기</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (isEditing) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsEditing(false)}
          >
            <ArrowLeft aria-hidden="true" />
            상세로 돌아가기
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">도서 수정</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              저장하면 상세 정보와 목록이 함께 갱신됩니다.
            </p>
          </div>
        </div>

        <BookForm
          initialBook={book}
          submitLabel="저장하기"
          isSubmitting={updateBookMutation.isPending}
          onCancel={() => setIsEditing(false)}
          onSubmit={(payload) =>
            updateBookMutation.mutate(
              { id: book.id, payload },
              { onSuccess: () => setIsEditing(false) },
            )
          }
          serverError={
            updateBookMutation.isError
              ? getApiErrorMessage(
                  updateBookMutation.error,
                  '도서 정보를 수정하지 못했습니다. 입력값을 확인해 주세요.',
                )
              : null
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/">
          <ArrowLeft aria-hidden="true" />
          목록으로
        </Link>
      </Button>

      <Card>
        <CardContent className="grid gap-6 p-6 md:grid-cols-[220px_minmax(0,1fr)]">
          <div className="space-y-2">
            <Dialog>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="group mx-auto block w-full max-w-[220px] cursor-zoom-in rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  aria-label={`${book.title} 표지 크게 보기`}
                >
                  <BookCover
                    src={book.imageUrl}
                    title={book.title}
                    className="shadow-lg ring-1 ring-black/5 transition group-hover:brightness-95"
                  />
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>{book.title}</DialogTitle>
                  <DialogDescription>
                    {book.author} · 표지 이미지
                  </DialogDescription>
                </DialogHeader>
                <BookCover
                  src={book.imageUrl}
                  title={book.title}
                  className="mx-auto w-full max-w-[300px] shadow-lg"
                />
              </DialogContent>
            </Dialog>
            <p className="text-center text-xs text-muted-foreground">
              표지를 클릭하면 크게 볼 수 있습니다.
            </p>
          </div>

          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-2">
                <StatusBadge status={book.status} />
                <h1 className="text-2xl leading-tight font-bold tracking-tight">
                  {book.title}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {book.author}
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <Pencil aria-hidden="true" />
                  수정
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={deleteBookMutation.isPending}
                    >
                      <Trash2 aria-hidden="true" />
                      삭제
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        도서를 삭제할까요?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        “{book.title}” 기록이 영구적으로 삭제됩니다. 이
                        작업은 되돌릴 수 없습니다.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel
                        disabled={deleteBookMutation.isPending}
                      >
                        취소
                      </AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        disabled={deleteBookMutation.isPending}
                        onClick={() =>
                          deleteBookMutation.mutate(book.id)
                        }
                      >
                        {deleteBookMutation.isPending
                          ? '삭제 중...'
                          : '삭제'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <StarRating rating={book.rating} />
              <span className="text-sm text-muted-foreground">
                {formatRating(book.rating)}
              </span>
            </div>

            <Separator />

            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-muted-foreground">출판사</dt>
                <dd className="font-medium">
                  {book.publisher?.trim() || '정보 없음'}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">카테고리</dt>
                <dd className="font-medium">
                  {book.category?.trim() || '정보 없음'}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">등록일</dt>
                <dd className="font-medium">{formatDate(book.createdAt)}</dd>
              </div>
            </dl>

            <Separator />

            <section className="space-y-2">
              <h2 className="text-sm font-semibold">리뷰</h2>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                {book.review?.trim() || '작성된 리뷰가 없습니다.'}
              </p>
            </section>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
