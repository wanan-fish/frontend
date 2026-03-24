<template>
  <header class="nav glass-panel">
    <div class="left">
      <el-tooltip :content="appStore.sidebarCollapsed ? '展开菜单' : '收起菜单'" placement="bottom">
        <el-button
          class="sidebar-toggle"
          :icon="appStore.sidebarCollapsed ? Expand : Fold"
          circle
          :aria-label="appStore.sidebarCollapsed ? '展开菜单' : '收起菜单'"
          @click="appStore.toggleSidebar"
        />
      </el-tooltip>
    </div>

    <div class="right">
      <span class="status" :class="{ preview: permissionStore.isPreviewing }">{{ permissionStore.isPreviewing ? '预览中' : '在线' }}</span>
      <el-button :type="permissionStore.isPreviewing ? 'warning' : 'primary'" plain @click="handleMainAction">
        {{ permissionStore.isPreviewing ? '退出预览' : '退出登录' }}
      </el-button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Expand, Fold } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/modules/app'
import { usePermissionStore } from '@/stores/modules/permission'
import { useUserStore } from '@/stores/modules/user'

const router = useRouter()
const appStore = useAppStore()
const permissionStore = usePermissionStore()
const userStore = useUserStore()

const logout = () => {
  userStore.clearToken()
  router.push('/login')
}

const handleMainAction = () => {
  if (permissionStore.isPreviewing) {
    permissionStore.stopPreview()
    const currentPath = router.currentRoute.value.path
    if (!permissionStore.canAccessPath(currentPath)) {
      router.push(permissionStore.firstAccessiblePath)
    }
    return
  }

  logout()
}
</script>

<style scoped>
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 62px;
  padding: 0 18px;
}

.left {
  display: flex;
  align-items: center;
}

.sidebar-toggle {
  border-color: rgba(53, 81, 125, 0.2);
  color: #35517d;
  background: rgba(255, 255, 255, 0.9);
}

.sidebar-toggle:hover {
  border-color: rgba(255, 106, 61, 0.35);
  color: #ff6a3d;
  background: rgba(255, 106, 61, 0.1);
}

.right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  color: #0f7f76;
  background: rgba(0, 168, 157, 0.14);
}

.status.preview {
  color: #ad5a00;
  background: rgba(255, 179, 61, 0.2);
}
</style>
