<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索用户名 / 手机号" clearable />
      <el-select v-model="role" placeholder="角色" clearable>
        <el-option label="超级管理员" value="超级管理员" />
        <el-option label="图书管理员" value="图书管理员" />
      </el-select>
      <el-button type="primary">新增用户</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" stripe>
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="phone" label="手机号" width="160" />
      <el-table-column prop="role" label="角色" width="140" />
      <el-table-column prop="status" label="状态" width="100" />
      <el-table-column prop="loginAt" label="最近登录" width="170" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getAdminUsersApi, type AdminUserItem } from '@/api/modules/console'

const keyword = ref('')
const role = ref('')
const loading = ref(false)
const rows = ref<AdminUserItem[]>([])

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

watch([keyword, role], async () => {
  await fetchUsers()
}, { immediate: true })
</script>

<style scoped>
.module-view {
  display: grid;
  gap: 12px;
}

.toolbar {
  display: grid;
  grid-template-columns: 1fr 180px auto;
  gap: 10px;
}
</style>
