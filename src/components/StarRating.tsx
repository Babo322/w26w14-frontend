import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  rating: number | null
  /** 전달하면 별점을 클릭해 수정할 수 있다. 0을 전달하면 평점이 해제된다. */
  onChange?: (rating: number) => void
  size?: 'sm' | 'default'
  className?: string
}

const STARS = [1, 2, 3, 4, 5] as const

export function StarRating({
  rating,
  onChange,
  size = 'default',
  className,
}: StarRatingProps) {
  const currentRating = rating ?? 0
  const starSize = size === 'sm' ? 'size-3.5' : 'size-4'

  if (!onChange) {
    return (
      <div
        className={cn('flex items-center gap-0.5', className)}
        aria-label={
          currentRating > 0 ? `평점 ${currentRating}점` : '평점 없음'
        }
      >
        {STARS.map((value) => (
          <Star
            key={value}
            aria-hidden="true"
            className={cn(
              starSize,
              value <= currentRating
                ? 'fill-amber-400 text-amber-400'
                : 'text-muted-foreground/30',
            )}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      className={cn('flex items-center gap-0.5', className)}
      role="group"
      aria-label="평점 선택"
    >
      {STARS.map((value) => (
        <button
          key={value}
          type="button"
          aria-label={`${value}점`}
          aria-pressed={value === currentRating}
          onClick={() => onChange(value === currentRating ? 0 : value)}
          className="rounded-sm p-0.5 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Star
            aria-hidden="true"
            className={cn(
              starSize,
              value <= currentRating
                ? 'fill-amber-400 text-amber-400'
                : 'text-muted-foreground/30',
            )}
          />
        </button>
      ))}
    </div>
  )
}
