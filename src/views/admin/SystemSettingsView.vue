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
        <el-button type="primary">保存设置</el-button>
      </el-form-item>
    </el-form>
  </section>
</template>

<script setup lang="ts">
import { reactive } from 'vue'

const form = reactive({
  maxBorrowDays: 30,
  borrowLimit: 10,
  finePerDay: 1,
  autoNotice: true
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
