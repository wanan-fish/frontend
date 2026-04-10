<template>
  <section class="role-view">
    <article class="glass-panel role-list">
      <h3>角色列表</h3>

      <div class="add-role">
        <el-input
          v-model="newRoleName"
          :disabled="!canManageRole"
          placeholder="输入角色名称"
          maxlength="20"
          clearable
          @keyup.enter="handleAddRole"
        />
        <el-button type="primary" :disabled="!canManageRole" @click="handleAddRole">新增角色</el-button>
      </div>

      <el-menu :default-active="activeRoleId" class="role-menu" @select="handleSelectRole">
        <el-menu-item v-for="role in permissionStore.roles" :key="role.id" :index="role.id">
          <div class="role-item">
            <span>{{ role.name }}</span>
            <el-button
              v-if="!role.builtin && canManageRole"
              text
              type="danger"
              size="small"
              @click.stop="handleDeleteRole(role.id, role.name)"
            >
              删除
            </el-button>
          </div>
        </el-menu-item>
      </el-menu>
    </article>

    <article class="glass-panel role-detail">
      <div class="header">
        <h3>权限配置</h3>
        <div class="tags">
          <el-tag type="success">当前登录角色：{{ permissionStore.currentRole?.name }}</el-tag>
          <el-tag v-if="permissionStore.isPreviewing" type="warning">预览中：{{ permissionStore.previewRole?.name }}</el-tag>
        </div>
      </div>

      <div class="top-actions">
        <el-button @click="startPreview">预览该角色页面权限</el-button>
        <el-button v-if="permissionStore.isPreviewing" type="warning" plain @click="stopPreview">退出预览</el-button>
      </div>

      <el-radio-group v-model="activePermissionPanel" class="permission-switch" size="small">
        <el-radio-button label="page">页面权限</el-radio-button>
        <el-radio-button label="operation">操作权限</el-radio-button>
      </el-radio-group>

      <div class="permission-panel">
        <div v-if="activePermissionPanel === 'page'" class="permission-section">
          <h4>页面权限</h4>
          <p class="tip">只勾选可访问页面。未勾选页面将不会在菜单展示，并禁止直接访问链接。</p>
          <el-checkbox-group v-model="pagePermissions" :disabled="!canEditPermission" class="permission-grid">
            <el-checkbox v-for="item in pageOptions" :key="item.path" :label="item.path">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </div>

        <div v-else class="permission-section">
          <h4>操作权限</h4>
          <p class="tip">用于控制页面内按钮与操作行为（如新增、删除、配置等）。</p>
          <el-checkbox-group v-model="operationPermissions" :disabled="!canEditPermission" class="permission-grid">
            <el-checkbox v-for="item in operationOptions" :key="item" :label="item">{{ item }}</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>

      <div class="actions">
        <el-button type="primary" :disabled="!canEditPermission" @click="handleSave">保存权限</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { OPERATION_PERMISSION_OPTIONS, usePermissionStore } from '@/stores/modules/permission'

const permissionStore = usePermissionStore()

const newRoleName = ref('')
const activeRoleId = ref(permissionStore.currentRoleId)
const pagePermissions = ref<string[]>([])
const operationPermissions = ref<string[]>([])
const activePermissionPanel = ref<'page' | 'operation'>('page')

const pageOptions = computed(() => permissionStore.pagePermissionOptions)
const operationOptions = OPERATION_PERMISSION_OPTIONS
const canManageRole = computed(() => permissionStore.hasOperationPermission('角色管理'))
const canConfigPermission = computed(() => permissionStore.hasOperationPermission('权限配置'))
const canEditPermission = computed(() => canConfigPermission.value && !permissionStore.isPreviewing)

const activeRole = computed(() => permissionStore.roles.find((role) => role.id === activeRoleId.value))

watch(
  activeRole,
  (role) => {
    if (!role) {
      pagePermissions.value = []
      operationPermissions.value = []
      return
    }
    pagePermissions.value = [...role.pagePermissions]
    operationPermissions.value = [...role.operationPermissions]
  },
  { immediate: true }
)

const handleSelectRole = (roleId: string) => {
  activeRoleId.value = roleId
}

const handleAddRole = () => {
  if (!canManageRole.value) {
    ElMessage.warning('当前角色没有角色管理权限')
    return
  }

  const name = newRoleName.value.trim()
  if (!name) {
    ElMessage.warning('请输入角色名称')
    return
  }

  const exists = permissionStore.roles.some((item) => item.name === name)
  if (exists) {
    ElMessage.warning('角色名称已存在')
    return
  }

  const id = permissionStore.addRole(name)
  activeRoleId.value = id
  newRoleName.value = ''
  ElMessage.success('角色新增成功')
}

const handleDeleteRole = async (roleId: string, roleName: string) => {
  if (!canManageRole.value) {
    ElMessage.warning('当前角色没有角色管理权限')
    return
  }

  await ElMessageBox.confirm(`确认删除角色「${roleName}」吗？`, '删除角色', {
    type: 'warning'
  })

  const ok = permissionStore.removeRole(roleId)
  if (!ok) {
    ElMessage.warning('内置角色不允许删除')
    return
  }

  if (!permissionStore.roles.some((item) => item.id === activeRoleId.value)) {
    activeRoleId.value = permissionStore.roles[0]?.id || ''
  }

  ElMessage.success('角色删除成功')
}

const handleSave = () => {
  if (permissionStore.isPreviewing) {
    ElMessage.warning('预览模式下不允许保存，请先退出预览')
    return
  }

  if (!canConfigPermission.value) {
    ElMessage.warning('当前角色没有权限配置权限')
    return
  }

  if (!activeRoleId.value) {
    ElMessage.warning('请先选择角色')
    return
  }

  if (!pagePermissions.value.length) {
    ElMessage.warning('页面权限至少选择一个页面')
    return
  }

  permissionStore.updateRolePermissions(activeRoleId.value, {
    pagePermissions: pagePermissions.value,
    operationPermissions: operationPermissions.value
  })

  ElMessage.success('权限保存成功')
}

const handleReset = () => {
  const role = activeRole.value
  if (!role) {
    return
  }
  pagePermissions.value = [...role.pagePermissions]
  operationPermissions.value = [...role.operationPermissions]
}

const stopPreview = () => {
  permissionStore.stopPreview()
}

const startPreview = () => {
  if (!activeRoleId.value) {
    return
  }
  const ok = permissionStore.startPreview(activeRoleId.value)
  if (!ok) {
    ElMessage.warning('角色不存在，无法预览')
    return
  }
  ElMessage.success('已进入预览模式')
}
</script>

<style scoped>
.role-view {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 12px;
}

.role-list,
.role-detail {
  padding: 14px;
}

h3 {
  margin: 0 0 10px;
}

h4 {
  margin: 0;
}

.add-role {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  margin-bottom: 10px;
}

.role-menu {
  border-right: none;
}

.role-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 8px;
}

.tags {
  display: flex;
  gap: 8px;
}

.top-actions {
  margin-bottom: 10px;
}

.permission-switch {
  margin-bottom: 12px;
}

.permission-panel {
  height: 320px;
  overflow-y: auto;
  padding-right: 4px;
}

.tip {
  margin: 6px 0 10px;
  font-size: 12px;
  color: var(--text-sub);
}

.permission-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  align-content: start;
}

.actions {
  margin-top: 14px;
  display: flex;
  gap: 10px;
}

@media (max-width: 960px) {
  .role-view {
    grid-template-columns: 1fr;
  }

  .permission-grid {
    grid-template-columns: 1fr;
  }
}
</style>
