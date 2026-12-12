import { axiosInstance } from './axiosInstance'
import type {
  BookResponse,
  CreateBookRequest,
  UpdateBookRequest,
} from '@/types/api'

/** GET /api/v1/books */
export async function getBooks(): Promise<BookResponse[]> {
  const { data } =
    await axiosInstance.get<BookResponse[]>('/api/v1/books')

  return data
}

/** GET /api/v1/books/{id} */
export async function getBook(id: string): Promise<BookResponse> {
  const { data } = await axiosInstance.get<BookResponse>(
    `/api/v1/books/${id}`,
  )

  return data
}

/** POST /api/v1/books */
export async function createBook(
  payload: CreateBookRequest,
): Promise<BookResponse> {
  const { data } = await axiosInstance.post<BookResponse>(
    '/api/v1/books',
    payload,
  )

  return data
}

/** PUT /api/v1/books/{id} */
export async function updateBook(
  id: string,
  payload: UpdateBookRequest,
): Promise<BookResponse> {
  const { data } = await axiosInstance.put<BookResponse>(
    `/api/v1/books/${id}`,
    payload,
  )

  return data
}

/** DELETE /api/v1/books/{id} */
export async function deleteBook(id: string): Promise<void> {
  await axiosInstance.delete(`/api/v1/books/${id}`)
}
