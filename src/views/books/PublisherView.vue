<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索出版社" clearable />
      <el-button type="primary">新增出版社</el-button>
    </div>

    <el-table :data="filteredData" stripe>
      <el-table-column prop="name" label="出版社" />
      <el-table-column prop="contact" label="联系人" width="140" />
      <el-table-column prop="phone" label="联系电话" width="160" />
      <el-table-column prop="bookCount" label="图书数量" width="120" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const keyword = ref('')

const rows = ref([
  { name: '机械工业出版社', contact: '王敏', phone: '13800001234', bookCount: 132 },
  { name: '人民邮电出版社', contact: '张华', phone: '13800004567', bookCount: 165 },
  { name: '电子工业出版社', contact: '李洋', phone: '13800007890', bookCount: 118 }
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
