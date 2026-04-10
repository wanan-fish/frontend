import request from '@/utils/request'

export type PublisherItem = {
  name: string
  contact: string
  phone: string
  bookCount: number
}

export type AdminUserItem = {
  id: number
  username: string
  name: string
  email: string
  role: string
  status: string
  loginAt: string
}

export type UpdateAdminUserPayload = {
  username: string
  email: string
  roleId: 'admin' | 'book' | 'audit'
}

export type CreateAdminUserPayload = UpdateAdminUserPayload & {
  password: string
}

export type OperationLogItem = {
  operator: string
  module: string
  action: string
  ip: string
  time: string
}

export type InventoryFlowItem = {
  id: string
  book: string
  type: '入库' | '出库' | '盘点'
  count: number
  operator: string
  time: string
}

export type SystemSettingsPayload = {
  maxBorrowDays: number
  borrowLimit: number
  finePerDay: number
  autoNotice: boolean
}

export const getPublisherListApi = (params?: { keyword?: string }) => {
  return request.get('/publisher/list', { params })
}

export const getAdminUsersApi = (params?: { keyword?: string; role?: string }) => {
  return request.get('/admin/users', { params })
}

export const createAdminUserApi = (payload: CreateAdminUserPayload) => {
  return request.post('/admin/users', payload)
}

export const updateAdminUserApi = (id: number, payload: UpdateAdminUserPayload) => {
  return request.put(`/admin/users/${id}`, payload)
}

export const resetAdminUserPasswordApi = (id: number, password: string) => {
  return request.put(`/admin/users/${id}/password`, { password })
}

export const getOperationLogsApi = (params?: { keyword?: string }) => {
  return request.get('/admin/logs', { params })
}

export const getInventoryFlowsApi = (params?: { keyword?: string; type?: string }) => {
  return request.get('/inventory/flows', { params })
}

export const getSystemSettingsApi = () => {
  return request.get('/system/settings')
}

export const updateSystemSettingsApi = (payload: SystemSettingsPayload) => {
  return request.put('/system/settings', payload)
}
