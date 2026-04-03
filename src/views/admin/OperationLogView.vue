<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索操作人 / 关键词" clearable />
      <el-button>导出日志</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" stripe>
      <el-table-column prop="operator" label="操作人" width="140" />
      <el-table-column prop="module" label="模块" width="140" />
      <el-table-column prop="action" label="操作" />
      <el-table-column prop="ip" label="IP" width="150" />
      <el-table-column prop="time" label="时间" width="170" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getOperationLogsApi, type OperationLogItem } from '@/api/modules/console'

const keyword = ref('')
const loading = ref(false)
const rows = ref<OperationLogItem[]>([])

const fetchLogs = async () => {
  loading.value = true
  try {
    const response = await getOperationLogsApi({ keyword: keyword.value.trim() || undefined })
    rows.value = (response.data?.data || []) as OperationLogItem[]
  } catch {
    ElMessage.error('日志数据加载失败')
    rows.value = []
  } finally {
    loading.value = false
  }
}

watch(keyword, async () => {
  await fetchLogs()
}, { immediate: true })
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
