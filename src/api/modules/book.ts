import request from '@/utils/request'

export type BookItem = {
  id: number
  name: string
  isbn: string
  coverUrl: string
  intro: string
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
  coverUrl: string
  intro: string
  author: string
  category: string
  totalStock: number
  availableStock: number
  status: '上架' | '下架'
}

export type BookAiRecognizePayload = {
  imageUrl: string
  ocrTextHint?: string
}

export type BookAiRecognizeResult = {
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

export const recognizeBookByAiApi = (payload: BookAiRecognizePayload) => {
  return request.post('/book/ai-recognize', payload)
}

export const recognizeBookFileByAiApi = (payload: {
  file: File
  extractCount?: number
  extractMode?: 'pages' | 'fields'
  manualHint?: string
  coverImageUrl?: string
}) => {
  const formData = new FormData()
  formData.append('file', payload.file)
  if (payload.extractCount != null) {
    formData.append('extractCount', String(payload.extractCount))
  }
  if (payload.extractMode) {
    formData.append('extractMode', payload.extractMode)
  }
  if (payload.manualHint) {
    formData.append('manualHint', payload.manualHint)
  }
  if (payload.coverImageUrl) {
    formData.append('coverImageUrl', payload.coverImageUrl)
  }
  return request.post('/book/ai-recognize/file', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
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
