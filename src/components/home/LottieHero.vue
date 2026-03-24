<template>
  <div ref="container" class="lottie-wrap" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import lottie, { type AnimationItem } from 'lottie-web'

const props = withDefaults(
  defineProps<{
    path?: string
  }>(),
  {
    path: 'https://assets3.lottiefiles.com/packages/lf20_jcikwtux.json'
  }
)

const container = ref<HTMLElement | null>(null)
let animation: AnimationItem | null = null

onMounted(() => {
  if (!container.value) return

  animation = lottie.loadAnimation({
    container: container.value,
    renderer: 'svg',
    loop: true,
    autoplay: true,
    path: props.path
  })
})

onBeforeUnmount(() => {
  animation?.destroy()
})
</script>

<style scoped>
.lottie-wrap {
  width: min(560px, 100%);
  height: clamp(220px, 38vw, 380px);
  margin: 0 auto;
}
</style>
