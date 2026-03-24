<template>
  <section class="module-view">
    <article class="glass-panel panel">
      <div class="toolbar">
        <el-button type="primary" :disabled="!canConfigPermission" @click="openCreateDialog">新增页面</el-button>
      </div>

      <el-table :data="rows" stripe>
        <el-table-column prop="name" label="页面名称" min-width="140" />
        <el-table-column prop="code" label="页面编码" width="140" />
        <el-table-column label="访问路径" min-width="170">
          <template #default="{ row }">{{ buildCustomPagePath(row.code) }}</template>
        </el-table-column>
        <el-table-column prop="icon" label="图标" width="130" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 1"
              :disabled="!canConfigPermission"
              inline-prompt
              active-text="启用"
              inactive-text="停用"
              @change="(value: string | number | boolean) => handleStatusChange(row.id, Boolean(value))"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="!canConfigPermission" @click="openEditDialog(row.id)">编辑</el-button>
            <el-button link type="danger" :disabled="!canConfigPermission" @click="handleDelete(row.id, row.name)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </article>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑页面' : '新增页面'" width="520px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="92px">
        <el-form-item label="页面名称" prop="name">
          <el-input v-model="form.name" maxlength="30" placeholder="例如：借阅分析" />
        </el-form-item>

        <el-form-item label="页面编码" prop="code">
          <el-input v-model="form.code" maxlength="20" placeholder="例如：borrow-report" />
          <div class="hint">将自动生成路径：{{ buildCustomPagePath(form.code || 'xxx') }}</div>
        </el-form-item>

        <el-form-item label="图标" prop="icon">
          <el-select v-model="form.icon" placeholder="选择图标">
            <el-option v-for="item in iconOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="页面说明">
          <el-input v-model="form.description" type="textarea" :rows="3" maxlength="120" show-word-limit />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  ICON_OPTIONS,
  buildCustomPagePath,
  type CustomPageConfig,
  usePermissionStore
} from '@/stores/modules/permission'

const permissionStore = usePermissionStore()
const canConfigPermission = computed(() => permissionStore.hasOperationPermission('权限配置'))

const formRef = ref<FormInstance>()
const dialogVisible = ref(false)
const editingId = ref('')

const rows = computed(() => [...permissionStore.customPages].sort((a, b) => (a.updatedAt > b.updatedAt ? -1 : 1)))
const iconOptions = ICON_OPTIONS

const form = reactive({
  name: '',
  code: '',
  icon: 'Document',
  description: ''
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入页面名称', trigger: 'blur' },
    { min: 2, max: 30, message: '长度应为 2-30 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入页面编码', trigger: 'blur' },
    { pattern: /^[a-z][a-z0-9-]{1,19}$/, message: '编码需以小写字母开头，仅含小写字母/数字/-', trigger: 'blur' }
  ],
  icon: [{ required: true, message: '请选择图标', trigger: 'change' }]
}

const resetForm = () => {
  form.name = ''
  form.code = ''
  form.icon = 'Document'
  form.description = ''
}

const fillForm = (page: CustomPageConfig) => {
  form.name = page.name
  form.code = page.code
  form.icon = page.icon
  form.description = page.description
}

const openCreateDialog = () => {
  if (!canConfigPermission.value) {
    ElMessage.warning('当前角色没有权限配置权限')
    return
  }

  editingId.value = ''
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (id: string) => {
  if (!canConfigPermission.value) {
    ElMessage.warning('当前角色没有权限配置权限')
    return
  }

  const target = permissionStore.customPages.find((item) => item.id === id)
  if (!target) {
    ElMessage.warning('页面不存在')
    return
  }

  editingId.value = id
  fillForm(target)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!canConfigPermission.value) {
    ElMessage.warning('当前角色没有权限配置权限')
    return
  }

  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) {
    return
  }

  if (editingId.value) {
    const result = permissionStore.updateCustomPage(editingId.value, {
      name: form.name,
      code: form.code,
      icon: form.icon,
      description: form.description
    })
    if (!result.ok) {
      ElMessage.warning(result.message || '保存失败')
      return
    }
    ElMessage.success('页面更新成功')
  } else {
    const result = permissionStore.addCustomPage({
      name: form.name,
      code: form.code,
      icon: form.icon,
      description: form.description
    })
    if (!result.ok) {
      ElMessage.warning(result.message || '新增失败')
      return
    }
    ElMessage.success('页面新增成功')
  }

  dialogVisible.value = false
}

const handleStatusChange = (id: string, enabled: boolean) => {
  if (!canConfigPermission.value) {
    ElMessage.warning('当前角色没有权限配置权限')
    return
  }

  permissionStore.setCustomPageStatus(id, enabled ? 1 : 0)
  ElMessage.success(enabled ? '页面已启用' : '页面已停用')
}

const handleDelete = async (id: string, name: string) => {
  if (!canConfigPermission.value) {
    ElMessage.warning('当前角色没有权限配置权限')
    return
  }

  await ElMessageBox.confirm(`确认删除页面「${name}」吗？`, '删除确认', {
    type: 'warning'
  })

  const ok = permissionStore.removeCustomPage(id)
  if (!ok) {
    ElMessage.warning('页面删除失败')
    return
  }

  ElMessage.success('页面已删除')
}
</script>

<style scoped>
.module-view {
  display: grid;
  gap: 12px;
}

.panel {
  padding: 14px;
}

.toolbar {
  margin-bottom: 12px;
}

.hint {
  margin-top: 6px;
  font-size: 12px;
  color: var(--text-sub);
}
</style>
