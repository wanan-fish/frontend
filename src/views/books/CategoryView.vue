<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索分类名称" clearable />
      <el-button type="primary">新增分类</el-button>
    </div>

    <el-table v-loading="loading" :data="filteredData" stripe>
      <el-table-column prop="name" label="分类名称" />
      <el-table-column prop="code" label="分类编码" width="160" />
      <el-table-column prop="bookCount" label="图书数量" width="120" />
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

type CategoryRow = {
  name: string
  code: string
  bookCount: number
  status: '启用'
}

const rows = ref<CategoryRow[]>([])

const buildCode = (name: string) =>
  name
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^\w\u4e00-\u9fa5]/g, '')
    .slice(0, 16)
    .toUpperCase()

const fetchCategories = async () => {
  loading.value = true
  try {
    const response = await getBookListApi()
    const books = (response.data?.data || []) as BookItem[]
    const counter = new Map<string, number>()

    books.forEach((book) => {
      const category = (book.category || '').trim()
      if (!category) {
        return
      }
      counter.set(category, (counter.get(category) || 0) + 1)
    })

    rows.value = Array.from(counter.entries())
      .map(([name, bookCount]) => ({
        name,
        code: buildCode(name),
        bookCount,
        status: '启用' as const
      }))
      .sort((a, b) => b.bookCount - a.bookCount)
  } catch {
    ElMessage.error('分类数据加载失败')
    rows.value = []
  } finally {
    loading.value = false
  }
}

const filteredData = computed(() => {
  if (!keyword.value.trim()) return rows.value
  return rows.value.filter((item) => item.name.includes(keyword.value.trim()))
})

onMounted(async () => {
  await fetchCategories()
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
