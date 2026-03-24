<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索分类名称" clearable />
      <el-button type="primary">新增分类</el-button>
    </div>

    <el-table :data="filteredData" stripe>
      <el-table-column prop="name" label="分类名称" />
      <el-table-column prop="code" label="分类编码" width="160" />
      <el-table-column prop="bookCount" label="图书数量" width="120" />
      <el-table-column prop="status" label="状态" width="120" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const keyword = ref('')

const rows = ref([
  { name: '软件工程', code: 'SE', bookCount: 248, status: '启用' },
  { name: '计算机基础', code: 'CS', bookCount: 412, status: '启用' },
  { name: '数据库', code: 'DB', bookCount: 136, status: '启用' }
])

const filteredData = computed(() => {
  if (!keyword.value.trim()) return rows.value
  return rows.value.filter((item) => item.name.includes(keyword.value.trim()))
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
