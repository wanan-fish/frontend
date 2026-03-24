<template>
  <section class="dashboard-view">
    <div class="kpi-grid">
      <article v-for="item in kpiCards" :key="item.title" class="kpi-card glass-panel">
        <p>{{ item.title }}</p>
        <strong>{{ item.value }}</strong>
        <span>{{ item.desc }}</span>
      </article>
    </div>

    <div class="panel-grid">
      <article class="glass-panel panel">
        <h3>热门图书 Top 5</h3>
        <el-table :data="topBooks" stripe>
          <el-table-column prop="name" label="书名" />
          <el-table-column prop="borrowCount" label="借阅次数" width="120" />
          <el-table-column prop="category" label="分类" width="140" />
        </el-table>
      </article>

      <article class="glass-panel panel">
        <h3>最新操作日志</h3>
        <ul class="logs">
          <li v-for="log in latestLogs" :key="log.id">
            <span class="time">{{ log.time }}</span>
            <span>{{ log.text }}</span>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
const kpiCards = [
  { title: '今日借阅', value: '128', desc: '较昨日 +18' },
  { title: '今日归还', value: '96', desc: '处理率 93%' },
  { title: '当前在借', value: '1,024', desc: '全馆实时在借' },
  { title: '逾期人数', value: '23', desc: '需人工跟进' }
]

const topBooks = [
  { name: '重构', borrowCount: 132, category: '软件工程' },
  { name: '领域驱动设计', borrowCount: 117, category: '系统设计' },
  { name: '算法导论', borrowCount: 109, category: '计算机基础' },
  { name: '代码整洁之道', borrowCount: 101, category: '工程实践' },
  { name: '深入理解计算机系统', borrowCount: 95, category: '计算机基础' }
]

const latestLogs = [
  { id: 1, time: '10:42', text: '管理员 LiMing 新增图书《微服务设计》' },
  { id: 2, time: '10:31', text: '读者 20240111 完成还书 2 本' },
  { id: 3, time: '09:58', text: '系统自动推送逾期提醒 15 条' },
  { id: 4, time: '09:22', text: '盘点任务 INV-240324 已完成' }
]
</script>

<style scoped>
.dashboard-view {
  display: grid;
  gap: 14px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.kpi-card {
  padding: 16px;
}

.kpi-card p {
  margin: 0;
  color: var(--text-sub);
}

.kpi-card strong {
  display: block;
  font-size: 30px;
  margin: 10px 0 6px;
  color: var(--brand-strong);
}

.kpi-card span {
  color: var(--text-sub);
  font-size: 13px;
}

.panel-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 12px;
}

.panel {
  padding: 16px;
}

.panel h3 {
  margin: 0 0 10px;
}

.logs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.logs li {
  display: grid;
  gap: 4px;
  padding-bottom: 10px;
  border-bottom: 1px dashed rgba(255, 106, 61, 0.2);
}

.time {
  color: var(--text-sub);
  font-size: 12px;
}

@media (max-width: 1100px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .panel-grid {
    grid-template-columns: 1fr;
  }
}
</style>
