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

    <el-table :data="filteredData" stripe>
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
import { computed, ref } from 'vue'

const keyword = ref('')
const type = ref('')

const rows = ref([
  { id: 'INV24032401', book: '微服务设计', type: '入库', count: 20, operator: '管理员A', time: '2026-03-24 09:10' },
  { id: 'INV24032402', book: '重构', type: '出库', count: 2, operator: '管理员B', time: '2026-03-24 10:02' },
  { id: 'INV24032403', book: '算法导论', type: '盘点', count: -1, operator: '管理员A', time: '2026-03-24 11:21' }
])

const filteredData = computed(() => {
  const key = keyword.value.trim()
  return rows.value.filter((item) => {
    const passKeyword = !key || item.book.includes(key)
    const passType = !type.value || item.type === type.value
    return passKeyword && passType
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
  grid-template-columns: 180px 1fr auto;
  gap: 10px;
}
</style>
