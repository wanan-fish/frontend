import request from '@/utils/request'

export type RoleConfigPayload = {
  id: string
  name: string
  builtin?: boolean
  pagePermissions: string[]
  operationPermissions: string[]
}

export type CustomPagePayload = {
  id: string
  name: string
  code: string
  icon: string
  status: 0 | 1
  description: string
  createdAt: string
  updatedAt: string
}

export type PermissionSnapshotPayload = {
  roles: RoleConfigPayload[]
  currentRoleId: string
  customPages: CustomPagePayload[]
}

export const loadPermissionSnapshotApi = async () => {
  const res = await request.get<{ code: string; message: string; data: PermissionSnapshotPayload }>('/permission/snapshot')
  return res.data.data
}

export const persistRolesApi = async (roles: RoleConfigPayload[]) => {
  await request.put('/permission/roles', { roles })
}

export const persistCurrentRoleApi = async (currentRoleId: string) => {
  await request.put('/permission/current-role', { currentRoleId })
}

export const persistCustomPagesApi = async (customPages: CustomPagePayload[]) => {
  await request.put('/permission/custom-pages', { customPages })
}
