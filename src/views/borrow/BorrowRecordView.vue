<template>
  <section class="module-view">
    <div class="toolbar glass-panel">
      <el-input v-model="keyword" placeholder="搜索读者 / 书名" clearable />
      <el-select v-model="status" placeholder="借阅状态" clearable>
        <el-option label="在借" value="在借" />
        <el-option label="已还" value="已还" />
        <el-option label="逾期" value="逾期" />
      </el-select>
      <el-button v-if="canBorrowRegister" type="primary" @click="openBorrowDialog">借书登记</el-button>
      <el-button v-if="canReturnRegister" @click="openReturnDialog">还书登记</el-button>
    </div>

    <el-table :data="rows" stripe>
      <el-table-column prop="id" label="记录ID" width="110" />
      <el-table-column prop="reader" label="读者" />
      <el-table-column prop="book" label="图书" />
      <el-table-column prop="borrowAt" label="借出时间" width="160" />
      <el-table-column prop="dueAt" label="应还时间" width="160" />
      <el-table-column prop="returnAt" label="归还时间" width="160" />
      <el-table-column prop="overdueDays" label="逾期天数" width="110" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === '逾期' ? 'danger' : scope.row.status === '在借' ? 'warning' : 'success'">
            {{ scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="scope">
          <el-button
            v-if="canRenewBorrow"
            text
            type="primary"
            :disabled="scope.row.status !== '在借'"
            @click="renew(scope.row)"
          >
            续借
          </el-button>
          <el-button v-if="canReturnRegister" text :disabled="scope.row.status === '已还'" @click="markReturned(scope.row)">还书</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="showBorrowDialog" title="借书登记" width="520px">
      <el-form label-width="90px">
        <el-form-item label="读者">
          <el-input v-model="borrowForm.reader" placeholder="请输入读者姓名" />
        </el-form-item>
        <el-form-item label="图书">
          <el-input v-model="borrowForm.book" placeholder="请输入图书名称" />
        </el-form-item>
        <el-form-item label="借出日期">
          <el-date-picker v-model="borrowForm.borrowAt" type="date" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="应还日期">
          <el-date-picker v-model="borrowForm.dueAt" type="date" value-format="YYYY-MM-DD" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showBorrowDialog = false">取消</el-button>
        <el-button type="primary" @click="saveBorrowRecord">确认借书</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showReturnDialog" title="还书登记" width="480px">
      <el-form label-width="90px">
        <el-form-item label="记录ID">
          <el-input-number v-model="returnRecordId" :min="1" :max="9999" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showReturnDialog = false">取消</el-button>
        <el-button type="primary" @click="saveReturnRecord">确认还书</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { usePermissionStore } from '@/stores/modules/permission'
import {
  createBorrowApi,
  getBorrowListApi,
  renewBorrowApi,
  returnBorrowApi,
  type BorrowItem
} from '@/api/modules/borrow'

type BorrowRow = {
  id: number
  reader: string
  book: string
  borrowAt: string
  dueAt: string
  returnAt: string
  overdueDays: number
  status: '在借' | '已还' | '逾期'
}

const keyword = ref('')
const status = ref('')
const showBorrowDialog = ref(false)
const showReturnDialog = ref(false)
const returnRecordId = ref(1)
const permissionStore = usePermissionStore()

const canBorrowRegister = computed(() => permissionStore.hasOperationPermission('借书登记'))
const canReturnRegister = computed(() => permissionStore.hasOperationPermission('还书登记'))
const canRenewBorrow = computed(() => permissionStore.hasOperationPermission('续借处理'))

const rows = ref<BorrowRow[]>([])

const borrowForm = reactive({
  reader: '',
  book: '',
  borrowAt: '2026-03-24',
  dueAt: '2026-04-14'
})

const currentDate = () => new Date().toISOString().slice(0, 10)

const openBorrowDialog = () => {
  borrowForm.reader = ''
  borrowForm.book = ''
  borrowForm.borrowAt = currentDate()
  borrowForm.dueAt = '2026-04-14'
  showBorrowDialog.value = true
}

const saveBorrowRecord = async () => {
  if (!canBorrowRegister.value) {
    ElMessage.warning('当前角色没有借书登记权限')
    return
  }

  if (!borrowForm.reader.trim() || !borrowForm.book.trim() || !borrowForm.borrowAt || !borrowForm.dueAt) {
    ElMessage.warning('请补全借书信息')
    return
  }

  try {
    await createBorrowApi({
      reader: borrowForm.reader.trim(),
      book: borrowForm.book.trim(),
      borrowAt: borrowForm.borrowAt,
      dueAt: borrowForm.dueAt
    })
    showBorrowDialog.value = false
    ElMessage.success('借书登记成功')
    await fetchRows()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
}

const openReturnDialog = () => {
  returnRecordId.value = rows.value[0]?.id || 1001
  showReturnDialog.value = true
}

const markReturned = async (row: BorrowRow) => {
  if (!canReturnRegister.value) {
    ElMessage.warning('当前角色没有还书登记权限')
    return
  }

  try {
    await returnBorrowApi(row.id)
    ElMessage.success(`已完成还书：${row.book}`)
    await fetchRows()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
}

const saveReturnRecord = async () => {
  if (!canReturnRegister.value) {
    ElMessage.warning('当前角色没有还书登记权限')
    return
  }

  const target = rows.value.find((item) => item.id === returnRecordId.value)
  if (!target) {
    ElMessage.warning('未找到该借阅记录')
    return
  }
  await markReturned(target)
  showReturnDialog.value = false
}

const renew = async (row: BorrowRow) => {
  if (!canRenewBorrow.value) {
    ElMessage.warning('当前角色没有续借处理权限')
    return
  }

  if (row.status !== '在借') return

  try {
    await renewBorrowApi(row.id)
    ElMessage.success('续借成功')
    await fetchRows()
  } catch {
    // 已由全局请求拦截器处理错误提示
  }
}

const fetchRows = async () => {
  const response = await getBorrowListApi({
    keyword: keyword.value.trim() || undefined,
    status: status.value || undefined
  })
  const list = (response.data?.data || []) as BorrowItem[]
  rows.value = list.map((item) => ({
    id: item.id,
    reader: item.reader,
    book: item.book,
    borrowAt: item.borrowAt,
    dueAt: item.dueAt,
    returnAt: item.returnAt,
    overdueDays: item.overdueDays,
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
  grid-template-columns: 1.2fr 180px auto auto;
  gap: 10px;
  padding: 12px;
}

@media (max-width: 1100px) {
  .toolbar {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
