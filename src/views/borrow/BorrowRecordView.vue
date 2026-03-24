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

    <el-table :data="filteredData" stripe>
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
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { usePermissionStore } from '@/stores/modules/permission'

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

const rows = ref<BorrowRow[]>([
  { id: 1001, reader: '李明', book: '重构', borrowAt: '2026-03-01', dueAt: '2026-03-21', returnAt: '-', overdueDays: 0, status: '在借' },
  { id: 1002, reader: '王悦', book: '算法导论', borrowAt: '2026-02-22', dueAt: '2026-03-14', returnAt: '2026-03-10', overdueDays: 0, status: '已还' },
  { id: 1003, reader: '赵晨', book: '代码整洁之道', borrowAt: '2026-02-20', dueAt: '2026-03-10', returnAt: '-', overdueDays: 14, status: '逾期' }
])

const borrowForm = reactive({
  reader: '',
  book: '',
  borrowAt: '2026-03-24',
  dueAt: '2026-04-14'
})

const currentDate = () => new Date().toISOString().slice(0, 10)

const filteredData = computed(() => {
  const key = keyword.value.trim()
  return rows.value.filter((item) => {
    const passKeyword = !key || item.reader.includes(key) || item.book.includes(key) || String(item.id).includes(key)
    const passStatus = !status.value || item.status === status.value
    return passKeyword && passStatus
  })
})

const openBorrowDialog = () => {
  borrowForm.reader = ''
  borrowForm.book = ''
  borrowForm.borrowAt = currentDate()
  borrowForm.dueAt = '2026-04-14'
  showBorrowDialog.value = true
}

const saveBorrowRecord = () => {
  if (!canBorrowRegister.value) {
    ElMessage.warning('当前角色没有借书登记权限')
    return
  }

  if (!borrowForm.reader.trim() || !borrowForm.book.trim() || !borrowForm.borrowAt || !borrowForm.dueAt) {
    ElMessage.warning('请补全借书信息')
    return
  }

  const nextId = Math.max(1000, ...rows.value.map((item) => item.id)) + 1
  rows.value.unshift({
    id: nextId,
    reader: borrowForm.reader.trim(),
    book: borrowForm.book.trim(),
    borrowAt: borrowForm.borrowAt,
    dueAt: borrowForm.dueAt,
    returnAt: '-',
    overdueDays: 0,
    status: '在借'
  })
  showBorrowDialog.value = false
  ElMessage.success('借书登记成功')
}

const openReturnDialog = () => {
  returnRecordId.value = rows.value[0]?.id || 1001
  showReturnDialog.value = true
}

const markReturned = (row: BorrowRow) => {
  if (!canReturnRegister.value) {
    ElMessage.warning('当前角色没有还书登记权限')
    return
  }

  row.status = '已还'
  row.returnAt = currentDate()
  row.overdueDays = 0
  ElMessage.success(`已完成还书：${row.book}`)
}

const saveReturnRecord = () => {
  if (!canReturnRegister.value) {
    ElMessage.warning('当前角色没有还书登记权限')
    return
  }

  const target = rows.value.find((item) => item.id === returnRecordId.value)
  if (!target) {
    ElMessage.warning('未找到该借阅记录')
    return
  }
  markReturned(target)
  showReturnDialog.value = false
}

const renew = (row: BorrowRow) => {
  if (!canRenewBorrow.value) {
    ElMessage.warning('当前角色没有续借处理权限')
    return
  }

  if (row.status !== '在借') return
  const dueDate = new Date(row.dueAt)
  dueDate.setDate(dueDate.getDate() + 14)
  row.dueAt = dueDate.toISOString().slice(0, 10)
  ElMessage.success(`续借成功，新应还日期：${row.dueAt}`)
}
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
