import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BookCoverProps {
  src?: string | null
  title: string
  className?: string
}

/**
 * 책 표지 이미지.
 * 이미지 URL이 없거나 로딩에 실패하면 대체 UI(placeholder)를 표시한다.
 */
export function BookCover({ src, title, className }: BookCoverProps) {
  const normalizedSrc = src?.trim() ? src.trim() : null
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const shouldShowImage =
    normalizedSrc !== null && failedSrc !== normalizedSrc

  return (
    <div
      className={cn(
        'relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-md bg-muted',
        className,
      )}
      aria-label={`${title} 표지`}
    >
      {shouldShowImage ? (
        <img
          src={normalizedSrc}
          alt={`${title} 책 표지`}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailedSrc(normalizedSrc)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-muted via-muted to-muted-foreground/20 p-4 text-center">
          <BookOpen
            className="size-8 text-muted-foreground/70"
            aria-hidden="true"
          />
          <span className="line-clamp-3 text-xs font-medium break-words text-muted-foreground">
            {title || '표지 이미지 없음'}
          </span>
        </div>
      )}
    </div>
  )
}
