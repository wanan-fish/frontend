import request from '@/utils/request'

export type ReaderItem = {
  id: number
  name: string
  studentNo: string
  phone: string
  borrowLimit: number
  activeBorrow: number
  status: '启用' | '停用'
}

type ReaderSavePayload = {
  name: string
  studentNo: string
  phone: string
  borrowLimit: number
  status: '启用' | '停用'
}

export const getReaderListApi = (params?: { keyword?: string; status?: string }) => {
  return request.get('/reader/list', { params })
}

export const createReaderApi = (payload: ReaderSavePayload) => {
  return request.post('/reader', payload)
}

export const updateReaderApi = (id: number, payload: ReaderSavePayload) => {
  return request.put(`/reader/${id}`, payload)
}

export const deleteReaderApi = (id: number) => {
  return request.delete(`/reader/${id}`)
}

export const updateReaderStatusApi = (id: number, status: '启用' | '停用') => {
  return request.put(`/reader/${id}/status`, { status })
}
