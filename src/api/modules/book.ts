import request from '@/utils/request'

export type BookItem = {
  id: number
  name: string
  isbn: string
  author: string
  category: string
  totalStock: number
  availableStock: number
  status: '上架' | '下架'
  updatedAt: string
}

type BookSavePayload = {
  name: string
  isbn: string
  author: string
  category: string
  totalStock: number
  availableStock: number
  status: '上架' | '下架'
}

export const getBookListApi = (params?: { keyword?: string; category?: string; status?: string }) => {
  return request.get('/book/list', { params })
}

export const createBookApi = (payload: BookSavePayload) => {
  return request.post('/book', payload)
}

export const updateBookApi = (id: number, payload: BookSavePayload) => {
  return request.put(`/book/${id}`, payload)
}

export const updateBookStatusApi = (id: number, status: '上架' | '下架') => {
  return request.put(`/book/${id}/status`, { status })
}

export const deleteBookApi = (id: number) => {
  return request.delete(`/book/${id}`)
}
