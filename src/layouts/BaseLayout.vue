<template>
  <div class="base-layout" :style="{ '--sidebar-width': appStore.sidebarCollapsed ? '72px' : '240px' }">
    <aside class="aside glass-panel" :class="{ collapsed: appStore.sidebarCollapsed }">
      <SideMenu />
    </aside>

    <section class="main">
      <AppNavbar />
      <PageHeader />
      <main class="content glass-panel">
        <RouterView v-slot="{ Component, route }">
          <Transition name="page" mode="out-in">
            <component :is="Component" :key="route.path" />
          </Transition>
        </RouterView>
      </main>
    </section>
  </div>
</template>

<script setup lang="ts">
import SideMenu from '@/components/layout/SideMenu.vue'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import { useAppStore } from '@/stores/modules/app'

const appStore = useAppStore()
</script>

<style scoped>
.base-layout {
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  min-height: 100vh;
  padding: 18px;
  gap: 16px;
  transition: grid-template-columns 0.25s ease;
}

.aside {
  overflow: hidden;
  position: relative;
}

.main {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  gap: 12px;
}

.content {
  overflow: auto;
  padding: 18px;
}

@media (max-width: 960px) {
  .base-layout {
    grid-template-columns: 1fr;
    padding: 10px;
  }

  .aside {
    width: 100% !important;
  }
}
</style>
