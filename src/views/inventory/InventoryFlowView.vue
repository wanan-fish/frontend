<template>
  <section class="module-view">
    <div class="toolbar">
      <el-select v-model="type" placeholder="操作类型" clearable>
        <el-option label="入库" value="入库" />
        <el-option label="出库" value="出库" />
        <el-option label="盘点" value="盘点" />
      </el-select>
      <el-input v-model="keyword" placeholder="搜索图书" clearable />
      <el-button type="primary">新建流水</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" stripe>
      <el-table-column prop="id" label="流水号" width="140" />
      <el-table-column prop="book" label="图书" />
      <el-table-column prop="type" label="类型" width="100" />
      <el-table-column prop="count" label="数量" width="90" />
      <el-table-column prop="operator" label="操作人" width="120" />
      <el-table-column prop="time" label="时间" width="170" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getInventoryFlowsApi, type InventoryFlowItem } from '@/api/modules/console'

const keyword = ref('')
const type = ref('')
const loading = ref(false)
const rows = ref<InventoryFlowItem[]>([])

const fetchFlows = async () => {
  loading.value = true
  try {
    const response = await getInventoryFlowsApi({
      keyword: keyword.value.trim() || undefined,
      type: type.value || undefined
    })
    rows.value = (response.data?.data || []) as InventoryFlowItem[]
  } catch {
    ElMessage.error('库存流水加载失败')
    rows.value = []
  } finally {
    loading.value = false
  }
}

watch([keyword, type], async () => {
  await fetchFlows()
}, { immediate: true })
</script>

<style scoped>
.module-view {
  display: grid;
  gap: 12px;
}

.toolbar {
  display: grid;
  grid-template-columns: 180px 1fr auto;
  gap: 10px;
}
</style>
