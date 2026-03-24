<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索操作人 / 关键词" clearable />
      <el-button>导出日志</el-button>
    </div>

    <el-table :data="filteredData" stripe>
      <el-table-column prop="operator" label="操作人" width="140" />
      <el-table-column prop="module" label="模块" width="140" />
      <el-table-column prop="action" label="操作" />
      <el-table-column prop="ip" label="IP" width="150" />
      <el-table-column prop="time" label="时间" width="170" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const keyword = ref('')

const rows = ref([
  { operator: 'admin', module: '图书管理', action: '新增图书《微服务设计》', ip: '10.1.12.5', time: '2026-03-24 10:42' },
  { operator: 'book_mgr', module: '借阅管理', action: '办理还书 2 本', ip: '10.1.12.7', time: '2026-03-24 10:31' },
  { operator: 'admin', module: '系统设置', action: '更新借阅上限为 10 本', ip: '10.1.12.5', time: '2026-03-24 09:50' }
])

const filteredData = computed(() => {
  const key = keyword.value.trim()
  if (!key) return rows.value
  return rows.value.filter((item) => item.operator.includes(key) || item.action.includes(key))
})
</script>

<style scoped>
.module-view {
  display: grid;
  gap: 12px;
}

.toolbar {
  display: flex;
  gap: 10px;
}
</style>
