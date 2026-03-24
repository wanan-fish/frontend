<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索逾期读者 / 图书" clearable />
      <el-button type="primary">批量提醒</el-button>
      <el-button>导出清单</el-button>
    </div>

    <el-table :data="filteredData" stripe>
      <el-table-column prop="reader" label="读者" />
      <el-table-column prop="book" label="图书" />
      <el-table-column prop="dueAt" label="应还时间" width="150" />
      <el-table-column prop="days" label="逾期天数" width="110" />
      <el-table-column prop="fine" label="应缴罚金" width="120" />
      <el-table-column prop="status" label="状态" width="110" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const keyword = ref('')

const rows = ref([
  { reader: '赵晨', book: '代码整洁之道', dueAt: '2026-03-10', days: 14, fine: '14.00', status: '待缴费' },
  { reader: '孙雨', book: '深入理解计算机系统', dueAt: '2026-03-12', days: 12, fine: '12.00', status: '待缴费' },
  { reader: '刘辰', book: '设计模式', dueAt: '2026-03-14', days: 10, fine: '10.00', status: '已提醒' }
])

const filteredData = computed(() => {
  const key = keyword.value.trim()
  if (!key) return rows.value
  return rows.value.filter((item) => item.reader.includes(key) || item.book.includes(key))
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
