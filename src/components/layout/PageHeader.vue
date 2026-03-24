<template>
  <section class="page-header glass-panel">
    <h1>{{ title }}</h1>
    <p>{{ subtitle }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const title = computed(() => (route.meta.title as string) || '页面')
const subtitle = computed(() => (route.meta.subtitle as string) || '图书管理系统后台管理页面')
</script>

<style scoped>
.page-header {
  padding: 14px 18px;
}

h1 {
  margin: 0;
  font-size: 22px;
}

p {
  margin: 6px 0 0;
  color: var(--text-sub);
}
</style>
