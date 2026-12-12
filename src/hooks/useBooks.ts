import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import {
  createBook,
  deleteBook,
  getBook,
  getBooks,
  updateBook,
} from '@/api/bookApi'
import { getApiErrorMessage } from '@/lib/errors'
import type { CreateBookRequest, UpdateBookRequest } from '@/types/api'

export const bookKeys = {
  all: ['books'] as const,
  detail: (id: string) => ['books', id] as const,
}

/** 내 독서 기록 목록 조회 */
export function useBooks() {
  return useQuery({
    queryKey: bookKeys.all,
    queryFn: getBooks,
  })
}

/** 도서 상세 조회 */
export function useBook(id: string | undefined) {
  const bookId = id ?? ''

  return useQuery({
    queryKey: bookKeys.detail(bookId),
    queryFn: () => getBook(bookId),
    enabled: bookId.length > 0,
  })
}

/** 도서 등록 */
export function useCreateBook() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (payload: CreateBookRequest) => createBook(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: bookKeys.all })
      toast.success('도서가 등록되었습니다.')
      navigate('/', { replace: true })
    },
  })
}

/** 도서 수정 */
export function useUpdateBook() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateBookRequest
    }) => updateBook(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: bookKeys.all })
      toast.success('도서 정보가 수정되었습니다.')
    },
  })
}

/** 도서 삭제 */
export function useDeleteBook() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (id: string) => deleteBook(id),
    onSuccess: (_data, id) => {
      // 삭제된 도서의 상세 캐시를 비우고 목록 캐시만 무효화한다.
      queryClient.setQueryData(bookKeys.detail(id), undefined)
      void queryClient.invalidateQueries({
        queryKey: bookKeys.all,
        exact: true,
      })
      toast.success('도서가 삭제되었습니다.')
      navigate('/', { replace: true })
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, '도서를 삭제하지 못했습니다.'),
      )
    },
  })
}
