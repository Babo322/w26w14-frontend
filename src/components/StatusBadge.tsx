import { Badge } from '@/components/ui/badge'
import {
  BOOK_STATUS_BADGE_CLASS,
  BOOK_STATUS_LABELS,
} from '@/constants/book'
import { cn } from '@/lib/utils'
import type { BookStatus } from '@/types/api'

interface StatusBadgeProps {
  status: BookStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        'border-0 font-medium',
        BOOK_STATUS_BADGE_CLASS[status],
        className,
      )}
    >
      {BOOK_STATUS_LABELS[status]}
    </Badge>
  )
}
