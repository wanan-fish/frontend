<template>
  <article class="stat-card glass-panel">
    <h3>{{ title }}</h3>
    <strong>{{ value }}</strong>
    <p>{{ desc }}</p>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  value: string
  desc: string
}>()
</script>

<style scoped>
.stat-card {
  padding: 18px;
}

h3 {
  margin: 0;
  color: var(--text-sub);
  font-size: 14px;
  font-weight: 600;
}

strong {
  display: block;
  margin-top: 12px;
  font-size: 32px;
  color: var(--brand-strong);
}

p {
  margin: 10px 0 0;
  color: var(--text-sub);
}
</style>
