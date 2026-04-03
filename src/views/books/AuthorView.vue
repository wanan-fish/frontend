<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索作者姓名" clearable />
      <el-button type="primary">新增作者</el-button>
    </div>

    <el-table v-loading="loading" :data="filteredData" stripe>
      <el-table-column prop="name" label="作者姓名" />
      <el-table-column prop="bookCount" label="关联图书" width="120" />
      <el-table-column prop="nationality" label="国籍" width="140" />
      <el-table-column prop="status" label="状态" width="120" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getBookListApi, type BookItem } from '@/api/modules/book'

const keyword = ref('')
const loading = ref(false)

type AuthorRow = {
  name: string
  bookCount: number
  nationality: string
  status: '启用'
}

const rows = ref<AuthorRow[]>([])

const fetchAuthors = async () => {
  loading.value = true
  try {
    const response = await getBookListApi()
    const books = (response.data?.data || []) as BookItem[]
    const counter = new Map<string, number>()

    books.forEach((book) => {
      const author = (book.author || '').trim()
      if (!author) {
        return
      }
      counter.set(author, (counter.get(author) || 0) + 1)
    })

    rows.value = Array.from(counter.entries())
      .map(([name, bookCount]) => ({
        name,
        bookCount,
        nationality: '未知',
        status: '启用' as const
      }))
      .sort((a, b) => b.bookCount - a.bookCount)
  } catch {
    ElMessage.error('作者数据加载失败')
    rows.value = []
  } finally {
    loading.value = false
  }
}

const filteredData = computed(() => {
  if (!keyword.value.trim()) return rows.value
  return rows.value.filter((item) => item.name.toLowerCase().includes(keyword.value.trim().toLowerCase()))
})

onMounted(async () => {
  await fetchAuthors()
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
