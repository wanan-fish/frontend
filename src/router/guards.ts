import type { Router } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { usePermissionStore } from '@/stores/modules/permission'

const WHITE_LIST = ['/login']

export const setupRouterGuards = (router: Router) => {
  router.beforeEach((to) => {
    const userStore = useUserStore()
    const permissionStore = usePermissionStore()

    if (WHITE_LIST.includes(to.path)) {
      if (to.path === '/login' && userStore.isLogin) {
        return permissionStore.firstAccessiblePath
      }
      return true
    }

    if (!userStore.isLogin) {
      return '/login'
    }

    if (!permissionStore.canAccessPath(to.path)) {
      return permissionStore.firstAccessiblePath
    }

    return true
  })
}
