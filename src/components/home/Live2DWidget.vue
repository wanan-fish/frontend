<template>
  <div class="live2d-anchor" aria-hidden="true" />
  <p v-if="errorText" class="live2d-fallback">{{ errorText }}</p>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const SCRIPT_ID = 'live2d-widget-script'
const STYLE_ID = 'live2d-widget-style'
const STYLE_HREF = '/live2d-widget/waifu.css'
const SCRIPT_SRC = '/live2d-widget/waifu-tips.js'
const WAIFU_PATH = '/live2d-widget/waifu-tips.json'
const CDN_PATH = '/live2d-models/'
const CUBISM2_PATH = '/live2d-widget/live2d.min.js'
const CHUNK_PATH = '/live2d-widget/chunk/index.js'

const errorText = ref('')
let live2dCanvasClickHandler: (() => void) | null = null
let toggleClickHandler: (() => void) | null = null
let currentToggleElement: HTMLElement | null = null

declare global {
  interface Window {
    initWidget?: (options?: Record<string, unknown>) => void
  }
}

const ensureScript = () => {
  return new Promise<void>((resolve, reject) => {
    if (window.initWidget) {
      resolve()
      return
    }

    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (existing) {
      // If previous load used a wrong script type, recreate it as module.
      if (existing.type !== 'module') {
        existing.remove()
      } else {
        existing.addEventListener('load', () => resolve(), { once: true })
        existing.addEventListener('error', () => reject(new Error('Live2D script load failed')), { once: true })
        return
      }
    }

    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.type = 'module'
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Live2D script load failed'))
    document.body.appendChild(script)
  })
}

const ensureStyle = () => {
  if (document.getElementById(STYLE_ID)) {
    return
  }

  const link = document.createElement('link')
  link.id = STYLE_ID
  link.rel = 'stylesheet'
  link.href = STYLE_HREF
  document.head.appendChild(link)
}

const waitForInitWidget = async () => {
  for (let i = 0; i < 25; i += 1) {
    if (window.initWidget) {
      return true
    }
    await new Promise((resolve) => window.setTimeout(resolve, 120))
  }
  return false
}

const waitForWaifuNode = async () => {
  for (let i = 0; i < 30; i += 1) {
    if (document.getElementById('waifu')) {
      return true
    }
    await new Promise((resolve) => window.setTimeout(resolve, 120))
  }
  return false
}

const ensureLocalAssets = async () => {
  const assets = [WAIFU_PATH, CUBISM2_PATH, CHUNK_PATH, `${CDN_PATH}model_list.json`]

  for (const asset of assets) {
    try {
      const response = await fetch(asset, { method: 'GET' })
      if (!response.ok) {
        return false
      }
    } catch {
      return false
    }
  }

  return true
}

const applyGlobalPosition = () => {
  const waifu = document.getElementById('waifu')
  const toggle = document.getElementById('waifu-toggle')

  waifu?.classList.add('app-live2d')
  toggle?.classList.add('app-live2d-toggle')
}

const setupClickFallback = () => {
  const canvas = document.getElementById('live2d')
  if (!canvas) return

  live2dCanvasClickHandler = () => {
    window.dispatchEvent(new Event('live2d:tapbody'))
  }

  canvas.addEventListener('click', live2dCanvasClickHandler)
}

const setupToggleBehavior = () => {
  const waifu = document.getElementById('waifu')
  const toggle = document.getElementById('waifu-toggle')
  if (!waifu || !toggle || !toggle.parentNode) return

  // Replace the original toggle node to remove built-in one-way restore listener.
  const customToggle = toggle.cloneNode(true) as HTMLElement
  toggle.parentNode.replaceChild(customToggle, toggle)
  customToggle.classList.add('app-live2d-toggle')
  customToggle.classList.remove('waifu-toggle-active')

  toggleClickHandler = () => {
    const folded = waifu.classList.toggle('waifu-folded')
    customToggle.classList.toggle('waifu-toggle-active', folded)
  }

  customToggle.addEventListener('click', toggleClickHandler)
  currentToggleElement = customToggle
}

onMounted(async () => {
  try {
    errorText.value = ''
    localStorage.removeItem('waifu-display')

    const localReady = await ensureLocalAssets()
    if (!localReady) {
      errorText.value = '本地看板娘资源不完整，请检查 live2d-widget 和 live2d-models 目录。'
      return
    }

    ensureStyle()
    await ensureScript()
    const ready = await waitForInitWidget()
    if (!ready) {
      errorText.value = '看板娘初始化失败，请刷新页面重试。'
      return
    }

    window.initWidget?.({
      waifuPath: WAIFU_PATH,
      cdnPath: CDN_PATH,
      cubism2Path: CUBISM2_PATH,
      modelId: 0,
      drag: false,
      logLevel: 'warn',
      tools: ['switch-model', 'switch-texture', 'photo', 'info']
    })

    const mounted = await waitForWaifuNode()
    if (!mounted) {
      errorText.value = '看板娘资源加载超时，请检查浏览器网络或重试。'
      return
    }

    applyGlobalPosition()
    setupClickFallback()
    setupToggleBehavior()
  } catch (error) {
    errorText.value = '看板娘加载失败，请稍后重试。'
    console.warn(error)
  }
})

onUnmounted(() => {
  const canvas = document.getElementById('live2d')
  if (canvas && live2dCanvasClickHandler) {
    canvas.removeEventListener('click', live2dCanvasClickHandler)
  }

  live2dCanvasClickHandler = null

  if (currentToggleElement && toggleClickHandler) {
    currentToggleElement.removeEventListener('click', toggleClickHandler)
  }

  currentToggleElement = null
  toggleClickHandler = null
  document.getElementById('waifu')?.remove()
  document.getElementById('waifu-toggle')?.remove()
})
</script>

<style scoped>
.live2d-anchor {
  width: 0;
  height: 0;
}

.live2d-fallback {
  margin: 12px 0 0;
  color: #8a5d00;
  font-size: 13px;
}
</style>
