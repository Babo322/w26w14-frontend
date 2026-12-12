import { Link, useNavigate } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { BookForm } from '@/components/BookForm'
import { Button } from '@/components/ui/button'
import { useCreateBook } from '@/hooks/useBooks'
import { getApiErrorMessage } from '@/lib/errors'

export function BookCreatePage() {
  const createBookMutation = useCreateBook()
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/">
            <ArrowLeft aria-hidden="true" />
            목록으로
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">새 도서 등록</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            읽고 있는 책이나 읽고 싶은 책의 정보를 기록해 보세요.
          </p>
        </div>
      </div>

      <BookForm
        submitLabel="등록하기"
        isSubmitting={createBookMutation.isPending}
        onSubmit={(payload) => createBookMutation.mutate(payload)}
        onCancel={() => navigate('/')}
        serverError={
          createBookMutation.isError
            ? getApiErrorMessage(
                createBookMutation.error,
                '도서를 등록하지 못했습니다. 입력값을 확인해 주세요.',
              )
            : null
        }
      />
    </div>
  )
}
