<template>
  <section class="dashboard-view">
    <div class="kpi-grid">
      <article v-for="item in kpiCards" :key="item.title" class="kpi-card glass-panel">
        <p>{{ item.title }}</p>
        <strong>{{ item.value }}</strong>
        <span>{{ item.desc }}</span>
      </article>
    </div>

    <div class="panel-grid">
      <article class="glass-panel panel">
        <h3>热门图书 Top 5</h3>
        <el-table v-loading="loading" :data="topBooks" stripe>
          <el-table-column prop="name" label="书名" />
          <el-table-column prop="borrowCount" label="借阅次数" width="120" />
          <el-table-column prop="category" label="分类" width="140" />
        </el-table>
      </article>

      <article class="glass-panel panel">
        <h3>最新操作日志</h3>
        <ul class="logs">
          <li v-for="log in latestLogs" :key="log.id">
            <span class="time">{{ log.time }}</span>
            <span>{{ log.text }}</span>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getBorrowListApi, type BorrowItem } from '@/api/modules/borrow'
import { getBookListApi, type BookItem } from '@/api/modules/book'
import { getOperationLogsApi, type OperationLogItem } from '@/api/modules/console'

const loading = ref(false)
const books = ref<BookItem[]>([])
const borrows = ref<BorrowItem[]>([])
const logs = ref<OperationLogItem[]>([])

const kpiCards = computed(() => {
  const today = new Date().toISOString().slice(0, 10)
  const todayBorrow = borrows.value.filter((item) => (item.borrowAt || '').slice(0, 10) === today).length
  const todayReturn = borrows.value.filter((item) => (item.returnAt || '').slice(0, 10) === today).length
  const activeBorrow = borrows.value.filter((item) => item.status === '在借').length
  const overdue = borrows.value.filter((item) => item.status === '逾期').length

  return [
    { title: '今日借阅', value: String(todayBorrow), desc: '实时统计' },
    { title: '今日归还', value: String(todayReturn), desc: '实时统计' },
    { title: '当前在借', value: String(activeBorrow), desc: '全馆实时在借' },
    { title: '逾期人数', value: String(overdue), desc: '需人工跟进' }
  ]
})

const topBooks = computed(() => {
  const countMap = new Map<string, number>()
  borrows.value.forEach((item) => {
    const bookName = item.book || ''
    if (!bookName) return
    countMap.set(bookName, (countMap.get(bookName) || 0) + 1)
  })

  return Array.from(countMap.entries())
    .map(([name, borrowCount]) => {
      const book = books.value.find((item) => item.name === name)
      return {
        name,
        borrowCount,
        category: book?.category || '-'
      }
    })
    .sort((a, b) => b.borrowCount - a.borrowCount)
    .slice(0, 5)
})

const latestLogs = computed(() => {
  return logs.value.slice(0, 8).map((item, index) => ({
    id: index + 1,
    time: (item.time || '').slice(11, 16),
    text: `${item.operator} 在 ${item.module} 执行：${item.action}`
  }))
})

const loadDashboardData = async () => {
  loading.value = true
  try {
    const [bookRes, borrowRes, logRes] = await Promise.all([
      getBookListApi(),
      getBorrowListApi(),
      getOperationLogsApi()
    ])

    books.value = (bookRes.data?.data || []) as BookItem[]
    borrows.value = (borrowRes.data?.data || []) as BorrowItem[]
    logs.value = (logRes.data?.data || []) as OperationLogItem[]
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadDashboardData()
})
</script>

<style scoped>
.dashboard-view {
  display: grid;
  gap: 14px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.kpi-card {
  padding: 16px;
}

.kpi-card p {
  margin: 0;
  color: var(--text-sub);
}

.kpi-card strong {
  display: block;
  font-size: 30px;
  margin: 10px 0 6px;
  color: var(--brand-strong);
}

.kpi-card span {
  color: var(--text-sub);
  font-size: 13px;
}

.panel-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 12px;
}

.panel {
  padding: 16px;
}

.panel h3 {
  margin: 0 0 10px;
}

.logs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.logs li {
  display: grid;
  gap: 4px;
  padding-bottom: 10px;
  border-bottom: 1px dashed rgba(255, 106, 61, 0.2);
}

.time {
  color: var(--text-sub);
  font-size: 12px;
}

@media (max-width: 1100px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .panel-grid {
    grid-template-columns: 1fr;
  }
}
</style>
