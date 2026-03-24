<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索作者姓名" clearable />
      <el-button type="primary">新增作者</el-button>
    </div>

    <el-table :data="filteredData" stripe>
      <el-table-column prop="name" label="作者姓名" />
      <el-table-column prop="bookCount" label="关联图书" width="120" />
      <el-table-column prop="nationality" label="国籍" width="140" />
      <el-table-column prop="status" label="状态" width="120" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const keyword = ref('')

const rows = ref([
  { name: 'Martin Fowler', bookCount: 8, nationality: '英国', status: '启用' },
  { name: 'Eric Evans', bookCount: 5, nationality: '美国', status: '启用' },
  { name: 'Robert C. Martin', bookCount: 6, nationality: '美国', status: '启用' }
])

const filteredData = computed(() => {
  if (!keyword.value.trim()) return rows.value
  return rows.value.filter((item) => item.name.toLowerCase().includes(keyword.value.trim().toLowerCase()))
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
