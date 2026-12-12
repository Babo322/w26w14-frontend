import { useState, type FormEvent } from 'react'
import { BookCover } from '@/components/BookCover'
import { StarRating } from '@/components/StarRating'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { BOOK_STATUS_OPTIONS } from '@/constants/book'
import type { BookResponse, BookStatus } from '@/types/api'

/** CreateBookRequest / UpdateBookRequest 모두에 할당 가능한 폼 결과 타입 */
export interface BookFormPayload {
  title: string
  author: string
  publisher?: string
  category?: string
  status: BookStatus
  rating?: number
  review?: string
  imageUrl?: string
}

interface BookFormProps {
  initialBook?: BookResponse
  submitLabel: string
  isSubmitting: boolean
  onSubmit: (payload: BookFormPayload) => void
  onCancel?: () => void
  serverError?: string | null
}

type FieldErrors = Partial<
  Record<'title' | 'author' | 'rating' | 'imageUrl', string>
>

function toOptional(value: string): string | undefined {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export function BookForm({
  initialBook,
  submitLabel,
  isSubmitting,
  onSubmit,
  onCancel,
  serverError,
}: BookFormProps) {
  const [title, setTitle] = useState(initialBook?.title ?? '')
  const [author, setAuthor] = useState(initialBook?.author ?? '')
  const [publisher, setPublisher] = useState(initialBook?.publisher ?? '')
  const [category, setCategory] = useState(initialBook?.category ?? '')
  const [status, setStatus] = useState<BookStatus>(
    initialBook?.status ?? 'BEFORE',
  )
  const [rating, setRating] = useState<number | null>(
    initialBook?.rating ?? null,
  )
  const [review, setReview] = useState(initialBook?.review ?? '')
  const [imageUrl, setImageUrl] = useState(initialBook?.imageUrl ?? '')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  function validate(): boolean {
    const errors: FieldErrors = {}

    if (!title.trim()) {
      errors.title = '도서 제목을 입력해 주세요.'
    }

    if (!author.trim()) {
      errors.author = '저자를 입력해 주세요.'
    }

    if (
      rating !== null &&
      (!Number.isInteger(rating) || rating < 1 || rating > 5)
    ) {
      errors.rating = '평점은 1점에서 5점 사이의 정수여야 합니다.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!validate()) {
      return
    }

    const payload: BookFormPayload = {
      title: title.trim(),
      author: author.trim(),
      publisher: toOptional(publisher),
      category: toOptional(category),
      status,
      rating: rating ?? undefined,
      review: toOptional(review),
      imageUrl: toOptional(imageUrl),
    }

    // 상위 컴포넌트에서 CreateBookRequest 또는 UpdateBookRequest로 사용된다.
    onSubmit(payload)
  }

  const previewTitle = title.trim() || '도서 제목'
  const previewImageUrl = imageUrl.trim() || null

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
        <Card>
          <CardHeader>
            <CardTitle>도서 정보</CardTitle>
            <CardDescription>
              제목과 저자는 필수이며, 나머지 항목은 선택 사항입니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="title">
                제목 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="예: 클린 코드"
                aria-invalid={Boolean(fieldErrors.title)}
                autoComplete="off"
              />
              {fieldErrors.title ? (
                <p className="text-xs text-destructive">{fieldErrors.title}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="author">
                저자 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="author"
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                placeholder="예: 로버트 C. 마틴"
                aria-invalid={Boolean(fieldErrors.author)}
                autoComplete="off"
              />
              {fieldErrors.author ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.author}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="publisher">출판사</Label>
              <Input
                id="publisher"
                value={publisher}
                onChange={(event) => setPublisher(event.target.value)}
                placeholder="예: 인사이트"
                autoComplete="off"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category">카테고리</Label>
              <Input
                id="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="예: 프로그래밍"
                autoComplete="off"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="status">독서 상태</Label>
              <Select
                value={status}
                onValueChange={(value) => setStatus(value as BookStatus)}
              >
                <SelectTrigger id="status" className="w-full">
                  <SelectValue placeholder="독서 상태 선택" />
                </SelectTrigger>
                <SelectContent>
                  {BOOK_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label>평점</Label>
              <div className="flex flex-wrap items-center gap-2">
                <StarRating rating={rating} onChange={setRating} />
                <span className="text-sm text-muted-foreground">
                  {rating ? `${rating}점` : '평점 없음'}
                </span>
                {rating !== null ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setRating(null)}
                  >
                    선택 안 함
                  </Button>
                ) : null}
              </div>
              {fieldErrors.rating ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.rating}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="review">리뷰</Label>
              <Textarea
                id="review"
                value={review}
                onChange={(event) => setReview(event.target.value)}
                placeholder="인상 깊었던 부분이나 감상을 자유롭게 기록해 보세요."
                rows={5}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="imageUrl">표지 이미지 URL</Label>
              <Input
                id="imageUrl"
                type="url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://example.com/cover.jpg"
                autoComplete="off"
              />
              <p className="text-xs text-muted-foreground">
                이미지가 없거나 불러오지 못하면 기본 표지가 표시됩니다.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">표지 미리보기</CardTitle>
            </CardHeader>
            <CardContent>
              <BookCover src={previewImageUrl} title={previewTitle} />
            </CardContent>
          </Card>
        </div>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {serverError}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            취소
          </Button>
        ) : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '저장 중...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
