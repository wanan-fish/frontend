<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索用户名 / 邮箱" clearable />
      <el-select v-model="role" placeholder="角色" clearable>
        <el-option label="超级管理员" value="超级管理员" />
        <el-option label="图书管理员" value="图书管理员" />
        <el-option label="审计员" value="审计员" />
      </el-select>
      <el-button type="primary" :disabled="!canManageUser" @click="openCreateDialog">新增用户</el-button>
      <el-button type="primary" :disabled="!canManageUser" @click="fetchUsers">刷新</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" stripe>
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="email" label="邮箱" min-width="220" />
      <el-table-column prop="role" label="角色" width="140" />
      <el-table-column prop="status" label="状态" width="100" />
      <el-table-column prop="loginAt" label="最近登录" width="170" />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="scope">
          <el-button link type="primary" :disabled="!canOperateRow(scope.row)" @click="openEditDialog(scope.row)">编辑</el-button>
          <el-button link type="warning" :disabled="!canOperateRow(scope.row)" @click="openResetPasswordDialog(scope.row)">重置密码</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="editVisible" title="编辑用户" width="460px" destroy-on-close>
      <el-form label-position="top">
        <el-form-item label="用户名">
          <el-input v-model="editForm.username" maxlength="64" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="editForm.email" maxlength="128" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="editForm.roleId" placeholder="请选择角色">
            <el-option label="超级管理员" value="admin" />
            <el-option label="图书管理员" value="book" />
            <el-option label="审计员" value="audit" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="createVisible" title="新增用户" width="460px" destroy-on-close>
      <el-form label-position="top">
        <el-form-item label="用户名">
          <el-input v-model="createForm.username" maxlength="64" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="createForm.email" maxlength="128" />
        </el-form-item>
        <el-form-item label="初始密码">
          <el-input v-model="createForm.password" type="password" maxlength="64" show-password />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="createForm.roleId" placeholder="请选择角色">
            <el-option label="超级管理员" value="admin" />
            <el-option label="图书管理员" value="book" />
            <el-option label="审计员" value="audit" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="creating" @click="handleCreate">创建</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createAdminUserApi,
  getAdminUsersApi,
  resetAdminUserPasswordApi,
  updateAdminUserApi,
  type AdminUserItem
} from '@/api/modules/console'
import { meApi } from '@/api/modules/auth'
import { usePermissionStore } from '@/stores/modules/permission'

const keyword = ref('')
const role = ref('')
const loading = ref(false)
const rows = ref<AdminUserItem[]>([])
const currentUserId = ref<number | null>(null)
const permissionStore = usePermissionStore()
const canManageUser = computed(() => permissionStore.hasOperationPermission('用户管理'))

const editVisible = ref(false)
const createVisible = ref(false)
const saving = ref(false)
const creating = ref(false)
const editingId = ref<number | null>(null)
const editForm = reactive({
  username: '',
  email: '',
  roleId: 'book' as 'admin' | 'book' | 'audit'
})
const createForm = reactive({
  username: '',
  email: '',
  password: '123456',
  roleId: 'book' as 'admin' | 'book' | 'audit'
})

const roleNameToId = (roleName: string) => {
  if (roleName === '超级管理员') return 'admin'
  if (roleName === '审计员') return 'audit'
  return 'book'
}

const canOperateRow = (row: AdminUserItem) => {
  if (!canManageUser.value) {
    return false
  }
  if (row.role !== '超级管理员') {
    return true
  }
  return currentUserId.value === row.id
}

const fetchCurrentUser = async () => {
  try {
    const response = await meApi()
    const id = response.data?.data?.id
    currentUserId.value = typeof id === 'number' ? id : null
  } catch {
    currentUserId.value = null
  }
}

const fetchUsers = async () => {
  loading.value = true
  try {
    const response = await getAdminUsersApi({
      keyword: keyword.value.trim() || undefined,
      role: role.value || undefined
    })
    rows.value = (response.data?.data || []) as AdminUserItem[]
  } catch {
    ElMessage.error('用户数据加载失败')
    rows.value = []
  } finally {
    loading.value = false
  }
}

const openEditDialog = (row: AdminUserItem) => {
  if (!canOperateRow(row)) {
    ElMessage.warning('超级管理员仅允许本人修改')
    return
  }
  editingId.value = row.id
  editForm.username = row.username
  editForm.email = row.email
  editForm.roleId = roleNameToId(row.role)
  editVisible.value = true
}

const openCreateDialog = () => {
  if (!canManageUser.value) {
    ElMessage.warning('当前角色没有用户管理权限')
    return
  }
  createForm.username = ''
  createForm.email = ''
  createForm.password = '123456'
  createForm.roleId = 'book'
  createVisible.value = true
}

const handleCreate = async () => {
  if (!createForm.username.trim() || !createForm.email.trim() || !createForm.password.trim()) {
    ElMessage.warning('用户名、邮箱和密码不能为空')
    return
  }
  if (createForm.password.trim().length < 6) {
    ElMessage.warning('初始密码至少 6 位')
    return
  }
  creating.value = true
  try {
    await createAdminUserApi({
      username: createForm.username.trim(),
      email: createForm.email.trim(),
      password: createForm.password.trim(),
      roleId: createForm.roleId
    })
    ElMessage.success('用户创建成功')
    createVisible.value = false
    await fetchUsers()
  } catch {
    ElMessage.error('用户创建失败')
  } finally {
    creating.value = false
  }
}

const openResetPasswordDialog = async (row: AdminUserItem) => {
  if (!canOperateRow(row)) {
    ElMessage.warning('超级管理员仅允许本人修改')
    return
  }

  try {
    const { value } = await ElMessageBox.prompt(`请输入「${row.username}」的新密码`, '重置密码', {
      confirmButtonText: '确认重置',
      cancelButtonText: '取消',
      inputType: 'password',
      inputValue: '123456',
      inputPattern: /^.{6,64}$/,
      inputErrorMessage: '密码长度需在 6-64 位'
    })

    await resetAdminUserPasswordApi(row.id, value)
    ElMessage.success('密码重置成功')
  } catch (error: unknown) {
    if (error === 'cancel' || error === 'close') {
      return
    }
    ElMessage.error('密码重置失败')
  }
}

const handleSave = async () => {
  if (!editingId.value) {
    return
  }
  if (!editForm.username.trim() || !editForm.email.trim()) {
    ElMessage.warning('用户名和邮箱不能为空')
    return
  }
  saving.value = true
  try {
    await updateAdminUserApi(editingId.value, {
      username: editForm.username.trim(),
      email: editForm.email.trim(),
      roleId: editForm.roleId
    })
    ElMessage.success('用户信息已更新')
    editVisible.value = false
    await fetchUsers()
  } catch {
    ElMessage.error('用户更新失败')
  } finally {
    saving.value = false
  }
}

watch([keyword, role], async () => {
  await fetchUsers()
}, { immediate: true })

fetchCurrentUser()
</script>

<style scoped>
.module-view {
  display: grid;
  gap: 12px;
}

.toolbar {
  display: grid;
  grid-template-columns: 1fr 180px auto auto;
  gap: 10px;
}
</style>
