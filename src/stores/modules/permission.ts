import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import {
  loadPermissionSnapshotApi,
  persistCurrentRoleApi,
  persistCustomPagesApi,
  persistRolesApi,
  type CustomPagePayload,
  type RoleConfigPayload
} from '@/api/modules/permission'

export type RoleConfig = {
  id: string
  name: string
  builtin?: boolean
  pagePermissions: string[]
  operationPermissions: string[]
}

export type CustomPageConfig = {
  id: string
  name: string
  code: string
  icon: string
  status: 0 | 1
  description: string
  createdAt: string
  updatedAt: string
}

export type PagePermissionOption = {
  label: string
  path: string
}

const BASE_PAGE_OPTIONS: PagePermissionOption[] = [
  { label: '工作台', path: '/dashboard' },
  { label: '图书列表', path: '/books/list' },
  { label: '分类管理', path: '/books/category' },
  { label: '作者管理', path: '/books/author' },
  { label: '出版社管理', path: '/books/publisher' },
  { label: '读者管理', path: '/readers/list' },
  { label: '借阅记录', path: '/borrow/records' },
  { label: '逾期管理', path: '/borrow/overdue' },
  { label: '库存流水', path: '/inventory/flow' },
  { label: '用户管理', path: '/admin/users' },
  { label: '角色权限', path: '/admin/roles' },
  { label: '页面管理', path: '/admin/pages' },
  { label: '操作日志', path: '/admin/logs' },
  { label: '系统设置', path: '/admin/settings' }
]

export const ICON_OPTIONS = [
  'Document',
  'Reading',
  'DataBoard',
  'Tickets',
  'CollectionTag',
  'Setting',
  'Memo',
  'FolderOpened'
] as const

export const buildCustomPagePath = (code: string) => `/custom/${code}`

export const OPERATION_PERMISSION_OPTIONS = [
  '图书新增',
  '图书编辑',
  '图书删除',
  '读者新增',
  '读者编辑',
  '读者删除',
  '借书登记',
  '还书登记',
  '续借处理',
  '角色管理',
  '权限配置',
  '系统参数修改'
] as const

const buildDefaultRoles = (): RoleConfig[] => {
  const allPages = BASE_PAGE_OPTIONS.map((item) => item.path)
  const allOps = [...OPERATION_PERMISSION_OPTIONS]

  return [
    {
      id: 'admin',
      name: '超级管理员',
      builtin: true,
      pagePermissions: allPages,
      operationPermissions: allOps
    },
    {
      id: 'book',
      name: '图书管理员',
      pagePermissions: [
        '/dashboard',
        '/books/list',
        '/books/category',
        '/books/author',
        '/books/publisher',
        '/readers/list',
        '/borrow/records',
        '/borrow/overdue',
        '/inventory/flow'
      ],
      operationPermissions: ['图书新增', '图书编辑', '读者新增', '读者编辑', '借书登记', '还书登记', '续借处理']
    },
    {
      id: 'audit',
      name: '审计员',
      pagePermissions: ['/dashboard', '/borrow/records', '/borrow/overdue', '/inventory/flow', '/admin/logs'],
      operationPermissions: []
    }
  ]
}

const normalizeRoles = (roles: RoleConfig[]): RoleConfig[] => {
  return roles.map((role) => {
    if (role.id === 'admin') {
      const adminPaths = BASE_PAGE_OPTIONS.map((item) => item.path)
      return {
        ...role,
        builtin: true,
        pagePermissions: [...new Set([...role.pagePermissions, ...adminPaths])]
      }
    }
    return role
  })
}

const parseCustomPages = (items: CustomPageConfig[] | null | undefined): CustomPageConfig[] => {
  if (!items || !Array.isArray(items)) {
    return []
  }

  return items.filter((item) => Boolean(item.code) && Boolean(item.name))
}

const parseRoles = (items: RoleConfig[] | null | undefined): RoleConfig[] => {
  if (!items || !Array.isArray(items) || items.length === 0) {
    return buildDefaultRoles()
  }

  return items
}

export const usePermissionStore = defineStore('permission', () => {
  const isHydrating = ref(true)
  const initialized = ref(false)

  const roles = ref<RoleConfig[]>(normalizeRoles(buildDefaultRoles()))
  const currentRoleId = ref(roles.value[0]?.id || 'admin')
  const previewRoleId = ref('')
  const customPages = ref<CustomPageConfig[]>([])

  const pagePermissionOptions = computed<PagePermissionOption[]>(() => {
    const customOptions = customPages.value
      .filter((item) => item.status === 1)
      .map((item) => ({
        label: item.name,
        path: buildCustomPagePath(item.code)
      }))
    return [...BASE_PAGE_OPTIONS, ...customOptions]
  })

  const currentRole = computed(() => roles.value.find((item) => item.id === currentRoleId.value) ?? roles.value[0])
  const previewRole = computed(() => roles.value.find((item) => item.id === previewRoleId.value))
  const isPreviewing = computed(() => Boolean(previewRoleId.value && previewRole.value))
  const effectiveRole = computed(() => (isPreviewing.value ? previewRole.value : currentRole.value) ?? roles.value[0])

  const allowedPageSet = computed(() => new Set(effectiveRole.value?.pagePermissions ?? []))
  const operationSet = computed(() => new Set(effectiveRole.value?.operationPermissions ?? []))

  const getCustomPageByCode = (code: string) => customPages.value.find((item) => item.code === code)

  const getCustomPageByPath = (path: string) => {
    if (!path.startsWith('/custom/')) {
      return undefined
    }
    const code = path.slice('/custom/'.length)
    return getCustomPageByCode(code)
  }

  const canAccessPath = (path: string) => {
    if (isPreviewing.value && path === '/admin/roles') {
      return true
    }

    if (path.startsWith('/custom/')) {
      const customPage = getCustomPageByPath(path)
      if (!customPage || customPage.status !== 1) {
        return false
      }
    }

    return allowedPageSet.value.has(path)
  }

  const firstAccessiblePath = computed(() => {
    const first = pagePermissionOptions.value.find((item) => canAccessPath(item.path))
    return first?.path || '/dashboard'
  })

  const hasOperationPermission = (code: string) => operationSet.value.has(code)

  const setCurrentRole = (roleId: string) => {
    if (!roles.value.some((item) => item.id === roleId)) {
      return
    }
    currentRoleId.value = roleId
  }

  const startPreview = (roleId: string) => {
    if (!roles.value.some((item) => item.id === roleId)) {
      return false
    }
    previewRoleId.value = roleId
    return true
  }

  const stopPreview = () => {
    previewRoleId.value = ''
  }

  const addRole = (name: string) => {
    const id = `role_${Date.now()}`
    const role: RoleConfig = {
      id,
      name,
      pagePermissions: ['/dashboard'],
      operationPermissions: []
    }
    roles.value.push(role)
    currentRoleId.value = id
    return id
  }

  const addCustomPage = (payload: Pick<CustomPageConfig, 'name' | 'code' | 'icon' | 'description'>) => {
    const normalizedCode = payload.code.trim().toLowerCase()
    const exists = customPages.value.some((item) => item.code === normalizedCode)
    if (exists) {
      return { ok: false, message: '页面编码已存在' }
    }

    const now = new Date().toISOString()
    const page: CustomPageConfig = {
      id: `page_${Date.now()}`,
      name: payload.name.trim(),
      code: normalizedCode,
      icon: payload.icon || 'Document',
      status: 1,
      description: payload.description.trim(),
      createdAt: now,
      updatedAt: now
    }

    customPages.value.push(page)
    const customPath = buildCustomPagePath(page.code)
    const adminRole = roles.value.find((item) => item.id === 'admin')
    if (adminRole && !adminRole.pagePermissions.includes(customPath)) {
      adminRole.pagePermissions.push(customPath)
    }
    return { ok: true }
  }

  const updateCustomPage = (id: string, payload: Pick<CustomPageConfig, 'name' | 'code' | 'icon' | 'description'>) => {
    const target = customPages.value.find((item) => item.id === id)
    if (!target) {
      return { ok: false, message: '页面不存在' }
    }

    const normalizedCode = payload.code.trim().toLowerCase()
    const duplicated = customPages.value.some((item) => item.id !== id && item.code === normalizedCode)
    if (duplicated) {
      return { ok: false, message: '页面编码已存在' }
    }

    const oldPath = buildCustomPagePath(target.code)
    target.name = payload.name.trim()
    target.code = normalizedCode
    target.icon = payload.icon || 'Document'
    target.description = payload.description.trim()
    target.updatedAt = new Date().toISOString()

    const newPath = buildCustomPagePath(target.code)
    if (newPath !== oldPath) {
      roles.value.forEach((role) => {
        role.pagePermissions = role.pagePermissions.map((path) => (path === oldPath ? newPath : path))
      })
    }

    return { ok: true }
  }

  const setCustomPageStatus = (id: string, status: 0 | 1) => {
    const target = customPages.value.find((item) => item.id === id)
    if (!target) {
      return false
    }
    target.status = status
    target.updatedAt = new Date().toISOString()
    return true
  }

  const removeCustomPage = (id: string) => {
    const target = customPages.value.find((item) => item.id === id)
    if (!target) {
      return false
    }

    const customPath = buildCustomPagePath(target.code)
    customPages.value = customPages.value.filter((item) => item.id !== id)
    roles.value.forEach((role) => {
      role.pagePermissions = role.pagePermissions.filter((path) => path !== customPath)
    })
    return true
  }

  const removeRole = (roleId: string) => {
    const role = roles.value.find((item) => item.id === roleId)
    if (!role || role.builtin) {
      return false
    }

    roles.value = roles.value.filter((item) => item.id !== roleId)
    if (currentRoleId.value === roleId) {
      currentRoleId.value = roles.value[0]?.id || 'admin'
    }
    if (previewRoleId.value === roleId) {
      previewRoleId.value = ''
    }
    return true
  }

  const updateRolePermissions = (roleId: string, payload: Pick<RoleConfig, 'pagePermissions' | 'operationPermissions'>) => {
    const role = roles.value.find((item) => item.id === roleId)
    if (!role) {
      return
    }

    role.pagePermissions = [...new Set(payload.pagePermissions)]
    role.operationPermissions = [...new Set(payload.operationPermissions)]
  }

  const initPermissionState = async () => {
    try {
      isHydrating.value = true
      const snapshot = await loadPermissionSnapshotApi()

      roles.value = normalizeRoles(parseRoles(snapshot.roles as RoleConfigPayload[]))
      currentRoleId.value = snapshot.currentRoleId || roles.value[0]?.id || 'admin'
      customPages.value = parseCustomPages(snapshot.customPages as CustomPagePayload[])
      initialized.value = true
    } catch {
      // Keep local defaults when backend is unavailable.
      initialized.value = false
    } finally {
      isHydrating.value = false
    }
  }

  watch(
    roles,
    (value) => {
      if (!initialized.value || isHydrating.value) {
        return
      }
      persistRolesApi(value)
    },
    { deep: true }
  )

  watch(currentRoleId, (value) => {
    if (!initialized.value || isHydrating.value) {
      return
    }
    persistCurrentRoleApi(value)
  })

  watch(
    customPages,
    (value) => {
      if (!initialized.value || isHydrating.value) {
        return
      }
      persistCustomPagesApi(value)
    },
    { deep: true }
  )

  return {
    roles,
    currentRoleId,
    currentRole,
    previewRole,
    previewRoleId,
    isPreviewing,
    effectiveRole,
    initialized,
    pagePermissionOptions,
    customPages,
    firstAccessiblePath,
    initPermissionState,
    setCurrentRole,
    startPreview,
    stopPreview,
    canAccessPath,
    hasOperationPermission,
    getCustomPageByCode,
    addRole,
    addCustomPage,
    updateCustomPage,
    setCustomPageStatus,
    removeCustomPage,
    removeRole,
    updateRolePermissions
  }
})
