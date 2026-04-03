<template>
  <section class="settings-view glass-panel">
    <h3>系统参数</h3>
    <el-form label-width="130px" class="settings-form">
      <el-form-item label="最大借阅天数">
        <el-input-number :min="1" :max="180" v-model="form.maxBorrowDays" />
      </el-form-item>
      <el-form-item label="读者借阅上限">
        <el-input-number :min="1" :max="50" v-model="form.borrowLimit" />
      </el-form-item>
      <el-form-item label="逾期罚金(元/天)">
        <el-input-number :min="0" :max="20" :step="0.5" v-model="form.finePerDay" />
      </el-form-item>
      <el-form-item label="自动提醒">
        <el-switch v-model="form.autoNotice" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="saving" @click="handleSave">保存设置</el-button>
      </el-form-item>
    </el-form>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getSystemSettingsApi, updateSystemSettingsApi } from '@/api/modules/console'

const form = reactive({
  maxBorrowDays: 30,
  borrowLimit: 10,
  finePerDay: 1,
  autoNotice: true
})

const saving = ref(false)

const loadSettings = async () => {
  try {
    const response = await getSystemSettingsApi()
    const data = response.data?.data
    if (!data) {
      return
    }
    form.maxBorrowDays = data.maxBorrowDays
    form.borrowLimit = data.borrowLimit
    form.finePerDay = data.finePerDay
    form.autoNotice = data.autoNotice
  } catch {
    ElMessage.error('系统参数加载失败')
  }
}

const handleSave = async () => {
  saving.value = true
  try {
    await updateSystemSettingsApi({
      maxBorrowDays: form.maxBorrowDays,
      borrowLimit: form.borrowLimit,
      finePerDay: form.finePerDay,
      autoNotice: form.autoNotice
    })
    ElMessage.success('系统参数已保存')
  } catch {
    // 已由全局请求拦截器处理错误提示
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await loadSettings()
})
</script>

<style scoped>
.settings-view {
  padding: 16px;
}

h3 {
  margin: 0 0 14px;
}

.settings-form {
  max-width: 540px;
}
</style>
