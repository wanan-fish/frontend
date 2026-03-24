<template>
  <section class="runtime-view glass-panel">
    <template v-if="page">
      <h2>{{ page.name }}</h2>
      <p class="path">访问路径：{{ route.path }}</p>
      <p class="desc">{{ page.description || '这是一个通过页面管理创建的自定义页面。你可以在这里接入真实业务组件。' }}</p>
    </template>

    <el-empty v-else description="页面不存在或已停用" />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePermissionStore } from '@/stores/modules/permission'

const route = useRoute()
const permissionStore = usePermissionStore()

const page = computed(() => {
  const code = String(route.params.code || '')
  const target = permissionStore.getCustomPageByCode(code)
  if (!target || target.status !== 1) {
    return undefined
  }
  return target
})
</script>

<style scoped>
.runtime-view {
  padding: 20px;
  min-height: 240px;
}

h2 {
  margin: 0 0 12px;
}

.path {
  margin: 0 0 8px;
  color: var(--text-sub);
}

.desc {
  margin: 0;
  line-height: 1.75;
}
</style>
