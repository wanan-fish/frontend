<template>
  <section class="module-view">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索出版社" clearable />
      <el-button type="primary">新增出版社</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" stripe>
      <el-table-column prop="name" label="出版社" />
      <el-table-column prop="contact" label="联系人" width="140" />
      <el-table-column prop="phone" label="联系电话" width="160" />
      <el-table-column prop="bookCount" label="图书数量" width="120" />
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { getPublisherListApi, type PublisherItem } from '@/api/modules/console'

const keyword = ref('')
const loading = ref(false)
const rows = ref<PublisherItem[]>([])

const fetchPublishers = async () => {
  loading.value = true
  try {
    const response = await getPublisherListApi({ keyword: keyword.value.trim() || undefined })
    rows.value = (response.data?.data || []) as PublisherItem[]
  } catch {
    ElMessage.error('出版社数据加载失败')
    rows.value = []
  } finally {
    loading.value = false
  }
}

watch(keyword, async () => {
  await fetchPublishers()
}, { immediate: true })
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
