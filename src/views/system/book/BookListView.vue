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
      <el-table-column prop="bookCode" label="编号" width="180" />
      <el-table-column prop="author" label="作者" />
      <el-table-column prop="category" label="分类" width="130" />
      <el-table-column prop="quantity" label="数量" width="90" />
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

    <el-dialog
      v-model="showFormDialog"
      :title="dialogMode === 'create' ? '新增图书' : '编辑图书'"
      width="560px"
      append-to-body
      destroy-on-close
    >
      <el-form label-width="90px" class="book-form">
        <el-form-item v-if="dialogMode === 'create'" label="录入方式">
          <el-switch
            v-model="isAiMode"
            inline-prompt
            active-text="AI识别"
            inactive-text="手动上传"
          />
        </el-form-item>

        <template v-if="dialogMode === 'create' && isAiMode">
          <el-form-item label="智能识别">
            <el-upload
              :auto-upload="false"
              :limit="1"
              :show-file-list="true"
              :on-change="handleAiBookFileUpload"
              :on-remove="handleBookFileRemove"
            >
              <template #trigger>
                <el-button :loading="aiRecognizing">上传并识别图书文件</el-button>
              </template>
              <template #tip>
                <div class="ai-tip">上传后将自动识别并匹配字段，完成后自动切回手动页。</div>
              </template>
            </el-upload>
          </el-form-item>
        </template>

        <template v-else>
        <el-form-item label="图书名称">
          <el-input v-model="form.name" placeholder="请输入图书名称" />
        </el-form-item>
        <el-form-item label="封面">
          <input
            ref="coverInputRef"
            type="file"
            accept="image/*"
            class="cover-input-hidden"
            @change="handleCoverInputChange"
          />
          <div class="cover-preview-wrap" @click="openCoverFilePicker">
            <img :src="displayCoverUrl" class="cover-preview" alt="book-cover" />
            <div class="cover-picker-tip">{{ form.coverUrl ? '点击更换封面' : '点击上传封面' }}</div>
            <button v-if="form.coverUrl" type="button" class="cover-remove-btn" @click.stop="removeCoverImage">×</button>
          </div>
        </el-form-item>
        <el-form-item label="编号">
          <el-input
            v-model="form.bookCode"
            :disabled="dialogMode === 'create'"
            :placeholder="dialogMode === 'create' ? '创建后自动生成（HHmmMMdd+当日序号）' : '图书编号'"
          />
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="form.quantity" :min="0" />
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="form.intro" type="textarea" :rows="3" placeholder="请输入图书简介" />
        </el-form-item>
        <el-form-item label="作者">
          <el-input v-model="form.author" placeholder="请输入作者" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="form.category" placeholder="请输入分类" />
        </el-form-item>
        </template>
      </el-form>

      <template #footer>
        <el-button @click="showFormDialog = false">取消</el-button>
        <el-button type="primary" @click="saveBook">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showDetailDialog" title="图书详情" width="520px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="图书名称">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="封面">
          <img :src="detailCoverUrl" class="detail-cover-preview" alt="book-cover" />
        </el-descriptions-item>
        <el-descriptions-item label="编号">{{ detailData.bookCode }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ detailData.quantity }}</el-descriptions-item>
        <el-descriptions-item label="简介">{{ detailData.intro || '-' }}</el-descriptions-item>
        <el-descriptions-item label="作者">{{ detailData.author }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ detailData.category }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ detailData.status }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadFile, UploadRawFile } from 'element-plus'
import { usePermissionStore } from '@/stores/modules/permission'
import {
  createBookApi,
  deleteBookApi,
  getBookListApi,
  recognizeBookFileByAiApi,
  updateBookApi,
  updateBookStatusApi,
  type BookAiRecognizeResult,
  type BookItem
} from '@/api/modules/book'

type BookRow = {
  id: number
  name: string
  bookCode: string
  coverUrl: string
  intro: string
  author: string
  category: string
  quantity: number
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
const aiRecognizing = ref(false)
const isAiMode = ref(false)
const coverInputRef = ref<HTMLInputElement | null>(null)

const form = reactive<BookRow>({
  id: 0,
  name: '',
  bookCode: '',
  coverUrl: '',
  intro: '',
  author: '',
  category: '',
  quantity: 1,
  status: '上架',
  updatedAt: ''
})

const detailData = reactive<BookRow>({
  id: 0,
  name: '',
  bookCode: '',
  coverUrl: '',
  intro: '',
  author: '',
  category: '',
  quantity: 0,
  status: '上架',
  updatedAt: ''
})

const aiForm = reactive({
  bookFile: null as UploadRawFile | null
})

const createDefaultCover = (title: string) => {
  const safeTitle = (title || '书名').trim().slice(0, 10) || '书名'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="156" height="208"><rect width="100%" height="100%" fill="#f2efe6"/><text x="50%" y="50%" font-size="18" text-anchor="middle" fill="#705a3a" dominant-baseline="middle">${safeTitle}</text></svg>`
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

const displayCoverUrl = computed(() => form.coverUrl || createDefaultCover(form.name))
const detailCoverUrl = computed(() => detailData.coverUrl || createDefaultCover(detailData.name))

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
  isAiMode.value = false
  aiForm.bookFile = null
  assignForm({
    id: 0,
    name: '',
    bookCode: '',
    coverUrl: '',
    intro: '',
    author: '',
    category: '',
    quantity: 1,
    status: '上架',
    updatedAt: currentDate()
  })
  showFormDialog.value = true
}

const handleBookFileRemove = () => {
  aiForm.bookFile = null
}

const openCoverFilePicker = () => {
  coverInputRef.value?.click()
}

const handleCoverInputChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const raw = target.files?.[0]
  if (!raw) {
    return
  }
  if (!raw.type.startsWith('image/')) {
    ElMessage.warning('请上传图片文件作为图书封面')
    target.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    const result = reader.result
    form.coverUrl = typeof result === 'string' ? result : ''
    target.value = ''
  }
  reader.readAsDataURL(raw)
}

const removeCoverImage = () => {
  form.coverUrl = ''
}

const getTitleFromFilename = (filename: string) => {
  const name = (filename || '').trim().replace(/\.[^.]+$/, '').trim()
  return name
}

const buildIntroFromFile = async (file: UploadRawFile) => {
  const filename = (file.name || '').toLowerCase()
  const isTxt = filename.endsWith('.txt') || file.type.startsWith('text/')
  if (!isTxt) {
    return ''
  }
  try {
    const rawText = await (file as unknown as File).text()
    const normalized = rawText.replace(/\s+/g, ' ').trim()
    if (!normalized) {
      return ''
    }
    return normalized.slice(0, 300)
  } catch {
    return ''
  }
}

const recognizeByAiFile = async () => {
  if (!canCreateBook.value) {
    ElMessage.warning('当前角色没有新增图书权限')
    return
  }

  if (!aiForm.bookFile) {
    ElMessage.warning('请先上传需要识别的文件')
    return
  }

  const coverUrl = form.coverUrl.trim()
  const currentFile = aiForm.bookFile as UploadRawFile
  const filenameTitle = getTitleFromFilename(currentFile?.name || '')
  const introFromFile = await buildIntroFromFile(currentFile)

  aiRecognizing.value = true
  try {
    const response = await recognizeBookFileByAiApi({
      file: aiForm.bookFile as unknown as File,
      extractMode: 'pages',
      extractCount: 10,
      coverImageUrl: coverUrl || undefined
    })
    const result = response.data?.data as BookAiRecognizeResult | undefined
    if (!result) {
      ElMessage.warning('AI识别未返回有效数据')
      return
    }

    form.name = filenameTitle || result.name || form.name
    form.author = result.author || form.author
    form.category = result.category || form.category
    form.quantity = Number.isFinite(result.totalStock) ? result.totalStock : form.quantity
    if (!form.intro.trim() && introFromFile) {
      form.intro = introFromFile
    }
    form.status = result.status === '下架' ? '下架' : '上架'
    isAiMode.value = false
    ElMessage.success('AI识别完成，已自动回填表单')
  } catch {
    // 已由全局请求拦截器处理错误提示
  } finally {
    aiRecognizing.value = false
  }
}

const handleAiBookFileUpload = async (file: UploadFile) => {
  const raw = file.raw as UploadRawFile | undefined
  if (!raw) {
    return
  }
  const lowerName = (raw.name || '').toLowerCase()
  const supported = ['.txt', '.pdf', '.doc', '.docx'].some((ext) => lowerName.endsWith(ext))
  if (!supported) {
    ElMessage.warning('仅支持 txt、pdf、doc、docx 文件识别')
    return
  }
  if (aiRecognizing.value) {
    return
  }
  aiForm.bookFile = raw
  const filenameTitle = getTitleFromFilename(raw.name || '')
  if (filenameTitle) {
    form.name = filenameTitle
  }
  await recognizeByAiFile()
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

  if (!form.name.trim() || !form.author.trim() || !form.category.trim()) {
    ElMessage.warning('请补全图书基础信息（名称、作者、分类）')
    return
  }

  if (form.quantity < 0) {
    ElMessage.warning('图书数量不能小于0')
    return
  }

  const payload = {
    name: form.name.trim(),
    isbn: dialogMode.value === 'create' ? '' : form.bookCode.trim(),
    coverUrl: form.coverUrl.trim(),
    intro: form.intro.trim(),
    author: form.author.trim(),
    category: form.category.trim(),
    totalStock: form.quantity,
    availableStock: form.quantity,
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
    bookCode: item.isbn,
    coverUrl: item.coverUrl || '',
    intro: item.intro || '',
    author: item.author,
    category: item.category,
    quantity: item.totalStock,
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

.ai-tip {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.cover-input-hidden {
  display: none;
}

.cover-preview-wrap {
  position: relative;
  margin-top: 8px;
  width: 78px;
  cursor: pointer;
}

.cover-preview {
  width: 78px;
  height: 104px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid var(--el-border-color);
}

.detail-cover-preview {
  width: 120px;
  height: 160px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--el-border-color);
}

.cover-remove-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 50%;
  background: #303133;
  color: #fff;
  cursor: pointer;
  line-height: 18px;
  padding: 0;
}

.cover-picker-tip {
  margin-top: 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  text-align: center;
}

@media (max-width: 1100px) {
  .toolbar {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
