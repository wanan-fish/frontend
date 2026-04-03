<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索逾期读者 / 图书" clearable />
      <el-button type="primary">批量提醒</el-button>
      <el-button>导出清单</el-button>
    </div>

    <el-table v-loading="loading" :data="filteredData" stripe>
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
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getBorrowListApi, type BorrowItem } from '@/api/modules/borrow'

const keyword = ref('')
const loading = ref(false)

type OverdueRow = {
  reader: string
  book: string
  dueAt: string
  days: number
  fine: string
  status: string
}

const rows = ref<OverdueRow[]>([])

const fetchOverdueRows = async () => {
  loading.value = true
  try {
    const response = await getBorrowListApi({ status: '逾期' })
    const list = (response.data?.data || []) as BorrowItem[]
    rows.value = list.map((item) => {
      const overdueDays = Number(item.overdueDays || 0)
      return {
        reader: item.reader,
        book: item.book,
        dueAt: item.dueAt,
        days: overdueDays,
        fine: overdueDays.toFixed(2),
        status: overdueDays > 0 ? '待缴费' : '已处理'
      }
    })
  } catch {
    ElMessage.error('逾期数据加载失败')
    rows.value = []
  } finally {
    loading.value = false
  }
}

const filteredData = computed(() => {
  const key = keyword.value.trim()
  if (!key) return rows.value
  return rows.value.filter((item) => item.reader.includes(key) || item.book.includes(key))
})

onMounted(async () => {
  await fetchOverdueRows()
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
