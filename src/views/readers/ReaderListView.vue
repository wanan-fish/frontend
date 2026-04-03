<template>
  <section class="module-view">
    <div class="toolbar glass-panel">
      <el-input v-model="keyword" placeholder="搜索读者姓名 / 学号" clearable />
      <el-select v-model="status" placeholder="状态" clearable>
        <el-option label="启用" value="启用" />
        <el-option label="停用" value="停用" />
      </el-select>
      <el-button v-if="canAddReader" type="primary" @click="openCreateDialog">新增读者</el-button>
    </div>

    <el-table :data="rows" stripe>
      <el-table-column prop="name" label="姓名" />
      <el-table-column prop="studentNo" label="学号" width="160" />
      <el-table-column prop="phone" label="手机号" width="160" />
      <el-table-column prop="borrowLimit" label="借阅上限" width="120" />
      <el-table-column prop="activeBorrow" label="当前在借" width="120" />
      <el-table-column prop="status" label="状态" width="120" />
      <el-table-column label="操作" width="280" fixed="right">
        <template #default="scope">
          <div class="op-buttons">
            <el-button v-if="canEditReader" text type="primary" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button v-if="canDeleteReader" text type="danger" @click="removeReader(scope.row.id)">删除</el-button>
            <el-button text type="primary" @click="openHistory(scope.row)">借阅历史</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="showFormDialog" :title="dialogMode === 'create' ? '新增读者' : '编辑读者'" width="520px">
      <el-form label-width="90px" class="reader-form">
        <div class="form-grid">
          <el-form-item label="姓名" class="col-6">
            <el-input v-model="form.name" placeholder="请输入读者姓名" />
          </el-form-item>
          <el-form-item label="学号" class="col-6">
            <el-input v-model="form.studentNo" :disabled="dialogMode === 'edit'" placeholder="请输入学号" />
          </el-form-item>
          <el-form-item label="手机号" class="col-6">
            <el-input v-model="form.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item label="借阅上限" class="col-6">
            <el-input-number v-model="form.borrowLimit" :min="0" />
          </el-form-item>
          <el-form-item label="状态" class="col-6">
            <el-select v-model="form.status" placeholder="请选择状态">
              <el-option label="启用" value="启用" />
              <el-option label="停用" value="停用" />
            </el-select>
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="showFormDialog = false">取消</el-button>
        <el-button type="primary" @click="saveReader">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showHistoryDialog" :title="`${activeReaderName} - 借阅历史`" width="620px">
      <el-table :data="historyRows" stripe>
        <el-table-column prop="book" label="图书" />
        <el-table-column prop="borrowAt" label="借出时间" width="130" />
        <el-table-column prop="returnAt" label="归还时间" width="130" />
        <el-table-column prop="status" label="状态" width="100" />
      </el-table>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermissionStore } from '@/stores/modules/permission'
import {
  createReaderApi,
  deleteReaderApi,
  getReaderListApi,
  updateReaderApi,
  type ReaderItem
} from '@/api/modules/reader'
import { getBorrowListApi, type BorrowItem } from '@/api/modules/borrow'

type ReaderRow = {
  id: number
  name: string
  studentNo: string
  phone: string
  borrowLimit: number
  activeBorrow: number
  status: '启用' | '停用'
}

const keyword = ref('')
const status = ref('')
const showHistoryDialog = ref(false)
const showFormDialog = ref(false)
const dialogMode = ref<'create' | 'edit'>('create')
const editingStudentNo = ref('')
const activeReaderName = ref('')
const permissionStore = usePermissionStore()

const canAddReader = computed(() => permissionStore.hasOperationPermission('读者新增'))
const canEditReader = computed(() => permissionStore.hasOperationPermission('读者编辑'))
const canDeleteReader = computed(() => permissionStore.hasOperationPermission('读者删除'))

const form = ref<ReaderRow>({
  id: 0,
  name: '',
  studentNo: '',
  phone: '',
  borrowLimit: 8,
  activeBorrow: 0,
  status: '启用'
})

const historyRows = ref([
  { book: '重构', borrowAt: '2026-02-01', returnAt: '2026-02-12', status: '已还' },
  { book: '领域驱动设计', borrowAt: '2026-03-01', returnAt: '-', status: '在借' }
])

const rows = ref<ReaderRow[]>([])

const openHistory = async (row: { name: string }) => {
  activeReaderName.value = row.name
  try {
    const response = await getBorrowListApi({ keyword: row.name })
    const list = (response.data?.data || []) as BorrowItem[]
    historyRows.value = list.map((item) => ({
      book: item.book,
      borrowAt: item.borrowAt,
      returnAt: item.returnAt,
      status: item.status
    }))
  } catch {
    historyRows.value = []
  }
  showHistoryDialog.value = true
}

const openCreateDialog = () => {
  dialogMode.value = 'create'
  editingStudentNo.value = ''
  form.value = {
    id: 0,
    name: '',
    studentNo: '',
    phone: '',
    borrowLimit: 8,
    activeBorrow: 0,
    status: '启用'
  }
  showFormDialog.value = true
}

const openEditDialog = (row: ReaderRow) => {
  dialogMode.value = 'edit'
  editingStudentNo.value = row.studentNo
  form.value = {
    ...row
  }
  showFormDialog.value = true
}

const saveReader = async () => {
  if (dialogMode.value === 'create' && !canAddReader.value) {
    ElMessage.warning('当前角色没有新增读者权限')
    return
  }

  if (dialogMode.value === 'edit' && !canEditReader.value) {
    ElMessage.warning('当前角色没有编辑读者权限')
    return
  }

  if (!form.value.name.trim() || !form.value.studentNo.trim()) {
    ElMessage.warning('请补全读者基础信息')
    return
  }

  try {
    const payload = {
      name: form.value.name.trim(),
      studentNo: form.value.studentNo.trim(),
      phone: form.value.phone.trim(),
      borrowLimit: form.value.borrowLimit,
      status: form.value.status
    }

    if (dialogMode.value === 'create') {
      await createReaderApi(payload)
      ElMessage.success('读者新增成功')
    } else {
      const target = rows.value.find((item) => item.studentNo === editingStudentNo.value)
      if (!target) {
        ElMessage.warning('未找到目标读者')
        return
      }
      await updateReaderApi(target.id, payload)
      ElMessage.success('读者信息已更新')
    }

    showFormDialog.value = false
    await fetchRows()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
}

const removeReader = async (id: number) => {
  if (!canDeleteReader.value) {
    ElMessage.warning('当前角色没有删除读者权限')
    return
  }
  await ElMessageBox.confirm('确认删除该读者吗？', '删除确认', { type: 'warning' })
  try {
    await deleteReaderApi(id)
    ElMessage.success('删除成功')
    await fetchRows()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
}

const fetchRows = async () => {
  const response = await getReaderListApi({
    keyword: keyword.value.trim() || undefined,
    status: status.value || undefined
  })
  const list = (response.data?.data || []) as ReaderItem[]
  rows.value = list.map((item) => ({
    id: item.id,
    name: item.name,
    studentNo: item.studentNo,
    phone: item.phone,
    borrowLimit: item.borrowLimit,
    activeBorrow: item.activeBorrow,
    status: item.status
  }))
}

onMounted(async () => {
  try {
    await fetchRows()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
})

watch(
  [keyword, status],
  async () => {
    try {
      await fetchRows()
    } catch {
      // 已由全局请求拦截器处理错误提示
    }
  }
)
</script>

<style scoped>
.module-view {
  display: grid;
  gap: 12px;
}

.toolbar {
  display: grid;
  grid-template-columns: 1.2fr 180px auto;
  gap: 10px;
  padding: 12px;
}

.op-buttons {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.reader-form {
  margin-top: 4px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 4px 12px;
}

.col-6 {
  grid-column: span 6;
}

.reader-form :deep(.el-input-number),
.reader-form :deep(.el-select) {
  width: 100%;
}

@media (max-width: 960px) {
  .form-grid {
    grid-template-columns: 1fr;
    gap: 2px;
  }

  .col-6 {
    grid-column: span 1;
  }
}
</style>
