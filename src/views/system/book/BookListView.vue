<template>
  <section class="book-view">
    <div class="toolbar glass-panel">
      <el-input v-model="query.keyword" placeholder="搜索书名 / ISBN" clearable />
      <el-select v-model="query.category" placeholder="分类" clearable>
        <el-option label="系统设计" value="系统设计" />
        <el-option label="工程实践" value="工程实践" />
        <el-option label="计算机基础" value="计算机基础" />
      </el-select>
      <el-select v-model="query.status" placeholder="状态" clearable>
        <el-option label="上架" value="上架" />
        <el-option label="下架" value="下架" />
      </el-select>
      <el-button @click="resetQuery">重置</el-button>
      <el-button v-if="canCreateBook" type="primary" @click="openCreateDialog">新增图书</el-button>
    </div>

    <el-table :data="tableData" stripe>
      <el-table-column prop="name" label="书名" min-width="220" />
      <el-table-column prop="isbn" label="ISBN" width="180" />
      <el-table-column prop="author" label="作者" />
      <el-table-column prop="category" label="分类" width="130" />
      <el-table-column prop="totalStock" label="总库存" width="90" />
      <el-table-column prop="availableStock" label="可借" width="80" />
      <el-table-column label="状态" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === '上架' ? 'success' : 'info'">{{ scope.row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="updatedAt" label="更新时间" width="150" />
      <el-table-column label="操作" width="300" fixed="right">
        <template #default="scope">
          <el-button text type="primary" @click="openDetailDialog(scope.row)">详情</el-button>
          <el-button v-if="canEditBook" text type="primary" @click="openEditDialog(scope.row)">编辑</el-button>
          <el-button v-if="canEditBook" text @click="toggleStatus(scope.row)">{{ scope.row.status === '上架' ? '下架' : '上架' }}</el-button>
          <el-button v-if="canDeleteBook" text type="danger" @click="removeBook(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="showFormDialog" :title="dialogMode === 'create' ? '新增图书' : '编辑图书'" width="560px">
      <el-form label-width="90px" class="book-form">
        <el-form-item label="书名">
          <el-input v-model="form.name" placeholder="请输入书名" />
        </el-form-item>
        <el-form-item label="ISBN">
          <el-input v-model="form.isbn" placeholder="请输入 ISBN" />
        </el-form-item>
        <el-form-item label="作者">
          <el-input v-model="form.author" placeholder="请输入作者" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="form.category" placeholder="请输入分类" />
        </el-form-item>
        <el-form-item label="总库存">
          <el-input-number v-model="form.totalStock" :min="0" />
        </el-form-item>
        <el-form-item label="可借库存">
          <el-input-number v-model="form.availableStock" :min="0" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showFormDialog = false">取消</el-button>
        <el-button type="primary" @click="saveBook">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showDetailDialog" title="图书详情" width="520px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="书名">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="ISBN">{{ detailData.isbn }}</el-descriptions-item>
        <el-descriptions-item label="作者">{{ detailData.author }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ detailData.category }}</el-descriptions-item>
        <el-descriptions-item label="总库存">{{ detailData.totalStock }}</el-descriptions-item>
        <el-descriptions-item label="可借库存">{{ detailData.availableStock }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ detailData.status }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermissionStore } from '@/stores/modules/permission'
import {
  createBookApi,
  deleteBookApi,
  getBookListApi,
  updateBookApi,
  updateBookStatusApi,
  type BookItem
} from '@/api/modules/book'

type BookRow = {
  id: number
  name: string
  isbn: string
  author: string
  category: string
  totalStock: number
  availableStock: number
  status: '上架' | '下架'
  updatedAt: string
}

const tableData = ref<BookRow[]>([])

const permissionStore = usePermissionStore()
const canCreateBook = computed(() => permissionStore.hasOperationPermission('图书新增'))
const canEditBook = computed(() => permissionStore.hasOperationPermission('图书编辑'))
const canDeleteBook = computed(() => permissionStore.hasOperationPermission('图书删除'))

const query = reactive({
  keyword: '',
  category: '',
  status: ''
})

const showFormDialog = ref(false)
const showDetailDialog = ref(false)
const dialogMode = ref<'create' | 'edit'>('create')
const editingId = ref<number | null>(null)

const form = reactive<BookRow>({
  id: 0,
  name: '',
  isbn: '',
  author: '',
  category: '',
  totalStock: 1,
  availableStock: 1,
  status: '上架',
  updatedAt: ''
})

const detailData = reactive<BookRow>({
  id: 0,
  name: '',
  isbn: '',
  author: '',
  category: '',
  totalStock: 0,
  availableStock: 0,
  status: '上架',
  updatedAt: ''
})

const currentDate = () => new Date().toISOString().slice(0, 10)

const assignForm = (target: BookRow) => {
  Object.assign(form, target)
}

const resetQuery = () => {
  query.keyword = ''
  query.category = ''
  query.status = ''
}

const openCreateDialog = () => {
  dialogMode.value = 'create'
  editingId.value = null
  assignForm({
    id: 0,
    name: '',
    isbn: '',
    author: '',
    category: '',
    totalStock: 1,
    availableStock: 1,
    status: '上架',
    updatedAt: currentDate()
  })
  showFormDialog.value = true
}

const openEditDialog = (row: BookRow) => {
  dialogMode.value = 'edit'
  editingId.value = row.id
  assignForm({ ...row })
  showFormDialog.value = true
}

const openDetailDialog = (row: BookRow) => {
  Object.assign(detailData, row)
  showDetailDialog.value = true
}

const saveBook = async () => {
  if (dialogMode.value === 'create' && !canCreateBook.value) {
    ElMessage.warning('当前角色没有新增图书权限')
    return
  }

  if (dialogMode.value === 'edit' && !canEditBook.value) {
    ElMessage.warning('当前角色没有编辑图书权限')
    return
  }

  if (!form.name.trim() || !form.isbn.trim() || !form.author.trim()) {
    ElMessage.warning('请补全图书基础信息')
    return
  }

  if (form.availableStock > form.totalStock) {
    ElMessage.warning('可借库存不能大于总库存')
    return
  }

  const payload = {
    name: form.name.trim(),
    isbn: form.isbn.trim(),
    author: form.author.trim(),
    category: form.category.trim(),
    totalStock: form.totalStock,
    availableStock: form.availableStock,
    status: form.status
  }

  try {
    if (dialogMode.value === 'create') {
      await createBookApi(payload)
      ElMessage.success('新增图书成功')
    } else if (editingId.value !== null) {
      await updateBookApi(editingId.value, payload)
      ElMessage.success('图书信息已更新')
    }

    showFormDialog.value = false
    await fetchBooks()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
}

const toggleStatus = async (row: BookRow) => {
  if (!canEditBook.value) {
    ElMessage.warning('当前角色没有编辑图书权限')
    return
  }

  const nextStatus: '上架' | '下架' = row.status === '上架' ? '下架' : '上架'
  try {
    await updateBookStatusApi(row.id, nextStatus)
    ElMessage.success(`已${nextStatus === '上架' ? '上架' : '下架'}：${row.name}`)
    await fetchBooks()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
}

const removeBook = async (id: number) => {
  if (!canDeleteBook.value) {
    ElMessage.warning('当前角色没有删除图书权限')
    return
  }

  await ElMessageBox.confirm('确认删除该图书吗？', '删除确认', { type: 'warning' })
  try {
    await deleteBookApi(id)
    ElMessage.success('删除成功')
    await fetchBooks()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
}

const fetchBooks = async () => {
  const response = await getBookListApi({
    keyword: query.keyword.trim() || undefined,
    category: query.category || undefined,
    status: query.status || undefined
  })
  const list = (response.data?.data || []) as BookItem[]
  tableData.value = list.map((item) => ({
    id: item.id,
    name: item.name,
    isbn: item.isbn,
    author: item.author,
    category: item.category,
    totalStock: item.totalStock,
    availableStock: item.availableStock,
    status: item.status,
    updatedAt: item.updatedAt
  }))
}

onMounted(async () => {
  try {
    await fetchBooks()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
})

watch(
  [() => query.keyword, () => query.category, () => query.status],
  async () => {
    try {
      await fetchBooks()
    } catch {
      // 已由全局请求拦截器处理错误提示
    }
  }
)
</script>

<style scoped>
.book-view {
  display: grid;
  gap: 14px;
}

.toolbar {
  display: grid;
  grid-template-columns: 1.3fr 180px 140px auto auto;
  gap: 10px;
  padding: 12px;
}

.book-form {
  margin-top: 8px;
}

@media (max-width: 1100px) {
  .toolbar {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
