import request from '@/utils/request'

export type BookItem = {
  id: number
  name: string
  author: string
  category: string
  updatedAt: string
}

export const getBookListApi = () => {
  return request.get('/book/list')
}
