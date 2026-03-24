<template>
  <div class="side-menu">
    <div class="brand">
      <span class="dot" />
      <span class="text" v-show="!appStore.sidebarCollapsed">Spark Admin</span>
    </div>

    <el-menu :default-active="route.path" :collapse="appStore.sidebarCollapsed" router class="menu" background-color="transparent">
      <el-menu-item v-if="canAccess('/dashboard')" index="/dashboard">
        <el-icon><DataBoard /></el-icon>
        <template #title>
          <span>工作台</span>
        </template>
      </el-menu-item>

      <el-sub-menu v-if="showBooksGroup" index="books">
        <template #title>
          <el-icon><Reading /></el-icon>
          <span>图书管理</span>
        </template>
        <el-menu-item v-if="canAccess('/books/list')" index="/books/list">
          <el-icon><List /></el-icon>
          <template #title><span>图书列表</span></template>
        </el-menu-item>
        <el-menu-item v-if="canAccess('/books/category')" index="/books/category">
          <el-icon><CollectionTag /></el-icon>
          <template #title><span>分类管理</span></template>
        </el-menu-item>
        <el-menu-item v-if="canAccess('/books/author')" index="/books/author">
          <el-icon><User /></el-icon>
          <template #title><span>作者管理</span></template>
        </el-menu-item>
        <el-menu-item v-if="canAccess('/books/publisher')" index="/books/publisher">
          <el-icon><OfficeBuilding /></el-icon>
          <template #title><span>出版社管理</span></template>
        </el-menu-item>
      </el-sub-menu>

      <el-menu-item v-if="canAccess('/readers/list')" index="/readers/list">
        <el-icon><Avatar /></el-icon>
        <template #title><span>读者管理</span></template>
      </el-menu-item>

      <el-sub-menu v-if="showBorrowGroup" index="borrow">
        <template #title>
          <el-icon><Tickets /></el-icon>
          <span>借阅管理</span>
        </template>
        <el-menu-item v-if="canAccess('/borrow/records')" index="/borrow/records">
          <el-icon><Document /></el-icon>
          <template #title><span>借阅记录</span></template>
        </el-menu-item>
        <el-menu-item v-if="canAccess('/borrow/overdue')" index="/borrow/overdue">
          <el-icon><Warning /></el-icon>
          <template #title><span>逾期管理</span></template>
        </el-menu-item>
      </el-sub-menu>

      <el-menu-item v-if="canAccess('/inventory/flow')" index="/inventory/flow">
        <el-icon><Box /></el-icon>
        <template #title><span>库存流水</span></template>
      </el-menu-item>

      <el-sub-menu v-if="visibleCustomPages.length > 0" index="custom-pages">
        <template #title>
          <el-icon><Document /></el-icon>
          <span>自定义页面</span>
        </template>
        <el-menu-item v-for="item in visibleCustomPages" :key="item.id" :index="buildCustomPagePath(item.code)">
          <el-icon><component :is="resolveIcon(item.icon)" /></el-icon>
          <template #title><span>{{ item.name }}</span></template>
        </el-menu-item>
      </el-sub-menu>

      <el-sub-menu v-if="showAdminGroup" index="admin">
        <template #title>
          <el-icon><Setting /></el-icon>
          <span>系统管理</span>
        </template>
        <el-menu-item v-if="canAccess('/admin/users')" index="/admin/users">
          <el-icon><UserFilled /></el-icon>
          <template #title><span>用户管理</span></template>
        </el-menu-item>
        <el-menu-item v-if="canAccess('/admin/roles')" index="/admin/roles">
          <el-icon><Key /></el-icon>
          <template #title><span>角色权限</span></template>
        </el-menu-item>
        <el-menu-item v-if="canAccess('/admin/pages')" index="/admin/pages">
          <el-icon><FolderOpened /></el-icon>
          <template #title><span>页面管理</span></template>
        </el-menu-item>
        <el-menu-item v-if="canAccess('/admin/logs')" index="/admin/logs">
          <el-icon><Memo /></el-icon>
          <template #title><span>操作日志</span></template>
        </el-menu-item>
        <el-menu-item v-if="canAccess('/admin/settings')" index="/admin/settings">
          <el-icon><Tools /></el-icon>
          <template #title><span>系统设置</span></template>
        </el-menu-item>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import {
  Avatar,
  Box,
  CollectionTag,
  DataBoard,
  Document,
  FolderOpened,
  Key,
  List,
  Memo,
  OfficeBuilding,
  Reading,
  Setting,
  Tickets,
  Tools,
  User,
  UserFilled,
  Warning
} from '@element-plus/icons-vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/modules/app'
import { buildCustomPagePath, usePermissionStore } from '@/stores/modules/permission'

const route = useRoute()
const appStore = useAppStore()
const permissionStore = usePermissionStore()

const iconMap = {
  Document,
  Reading,
  DataBoard,
  Tickets,
  CollectionTag,
  Setting,
  Memo,
  FolderOpened
}

const canAccess = (path: string) => permissionStore.canAccessPath(path)
const resolveIcon = (icon: string) => iconMap[icon as keyof typeof iconMap] || Document

const showBooksGroup = computed(
  () => canAccess('/books/list') || canAccess('/books/category') || canAccess('/books/author') || canAccess('/books/publisher')
)

const showBorrowGroup = computed(() => canAccess('/borrow/records') || canAccess('/borrow/overdue'))

const showAdminGroup = computed(
  () =>
    canAccess('/admin/users') ||
    canAccess('/admin/roles') ||
    canAccess('/admin/pages') ||
    canAccess('/admin/logs') ||
    canAccess('/admin/settings')
)

const visibleCustomPages = computed(() =>
  permissionStore.customPages
    .filter((item) => item.status === 1)
    .filter((item) => canAccess(buildCustomPagePath(item.code)))
)
</script>

<style scoped>
.side-menu {
  height: 100%;
  padding: 20px 10px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  padding: 0 8px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: linear-gradient(45deg, var(--brand), #ffb561);
  box-shadow: 0 0 12px rgba(255, 106, 61, 0.7);
}

.text {
  font-size: 18px;
  font-weight: 700;
}

.menu {
  border-right: none;
}

.menu :deep(.el-menu-item .el-icon),
.menu :deep(.el-sub-menu__title .el-icon) {
  font-size: 16px;
}
</style>
