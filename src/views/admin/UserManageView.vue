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

    <el-table :data="filteredData" stripe>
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
import { computed, ref } from 'vue'

const keyword = ref('')
const role = ref('')

const rows = ref([
  { username: 'admin', name: '系统管理员', phone: '13900001111', role: '超级管理员', status: '启用', loginAt: '2026-03-24 10:30' },
  { username: 'book_mgr', name: '王梅', phone: '13900002222', role: '图书管理员', status: '启用', loginAt: '2026-03-24 09:45' },
  { username: 'audit_mgr', name: '周晨', phone: '13900003333', role: '图书管理员', status: '停用', loginAt: '2026-03-20 18:22' }
])

const filteredData = computed(() => {
  const key = keyword.value.trim()
  return rows.value.filter((item) => {
    const passKeyword = !key || item.username.includes(key) || item.phone.includes(key)
    const passRole = !role.value || item.role === role.value
    return passKeyword && passRole
  })
})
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
