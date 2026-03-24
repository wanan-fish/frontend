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

    <el-table :data="filteredData" stripe>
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
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermissionStore } from '@/stores/modules/permission'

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

const tableData = ref<BookRow[]>([
  {
    id: 1,
    name: '领域驱动设计',
    isbn: '9787111222222',
    author: 'Eric Evans',
    category: '系统设计',
    totalStock: 15,
    availableStock: 5,
    status: '上架',
    updatedAt: '2026-03-20'
  },
  {
    id: 2,
    name: '重构',
    isbn: '9787111333333',
    author: 'Martin Fowler',
    category: '工程实践',
    totalStock: 12,
    availableStock: 8,
    status: '上架',
    updatedAt: '2026-03-18'
  },
  {
    id: 3,
    name: '算法导论',
    isbn: '9787111444444',
    author: 'Thomas H. Cormen',
    category: '计算机基础',
    totalStock: 20,
    availableStock: 0,
    status: '下架',
    updatedAt: '2026-03-10'
  }
])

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

const filteredData = computed(() => {
  const key = query.keyword.trim()
  return tableData.value.filter((item) => {
    const passKeyword = !key || item.name.includes(key) || item.isbn.includes(key)
    const passCategory = !query.category || item.category === query.category
    const passStatus = !query.status || item.status === query.status
    return passKeyword && passCategory && passStatus
  })
})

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

const saveBook = () => {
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

  if (dialogMode.value === 'create') {
    tableData.value.unshift({
      ...form,
      id: Math.max(0, ...tableData.value.map((item) => item.id)) + 1,
      updatedAt: currentDate()
    })
    ElMessage.success('新增图书成功')
  } else if (editingId.value !== null) {
    const index = tableData.value.findIndex((item) => item.id === editingId.value)
    if (index >= 0) {
      tableData.value[index] = {
        ...form,
        id: editingId.value,
        updatedAt: currentDate()
      }
      ElMessage.success('图书信息已更新')
    }
  }

  showFormDialog.value = false
}

const toggleStatus = (row: BookRow) => {
  if (!canEditBook.value) {
    ElMessage.warning('当前角色没有编辑图书权限')
    return
  }

  row.status = row.status === '上架' ? '下架' : '上架'
  row.updatedAt = currentDate()
  ElMessage.success(`已${row.status === '上架' ? '上架' : '下架'}：${row.name}`)
}

const removeBook = async (id: number) => {
  if (!canDeleteBook.value) {
    ElMessage.warning('当前角色没有删除图书权限')
    return
  }

  await ElMessageBox.confirm('确认删除该图书吗？', '删除确认', { type: 'warning' })
  tableData.value = tableData.value.filter((item) => item.id !== id)
  ElMessage.success('删除成功')
}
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
