import request from '@/utils/request'

export type BorrowItem = {
  id: number
  reader: string
  book: string
  borrowAt: string
  dueAt: string
  returnAt: string
  overdueDays: number
  status: '在借' | '已还' | '逾期'
}

type BorrowCreatePayload = {
  reader: string
  book: string
  borrowAt: string
  dueAt: string
}

export const getBorrowListApi = (params?: { keyword?: string; status?: string }) => {
  return request.get('/borrow/list', { params })
}

export const createBorrowApi = (payload: BorrowCreatePayload) => {
  return request.post('/borrow', payload)
}

export const returnBorrowApi = (id: number) => {
  return request.post(`/borrow/${id}/return`)
}

export const renewBorrowApi = (id: number) => {
  return request.post(`/borrow/${id}/renew`)
}
