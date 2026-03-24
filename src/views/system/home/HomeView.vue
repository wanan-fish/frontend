<template>
  <section class="home-view">
    <div class="hero glass-panel">
      <div class="intro">
        <h2>欢迎来到多彩中台</h2>
        <p>按模板手册快速启动项目，同时用 Lottie 动画增强首页表达，让页面更有动感与氛围。</p>
        <el-button type="primary" size="large">查看实施进度</el-button>
      </div>
      <LottieHero />
    </div>

    <div class="stats">
      <StatCard title="任务完成率" value="86%" desc="较上周提升 12%" />
      <StatCard title="在线成员" value="42" desc="当前协作活跃" />
      <StatCard title="待处理工单" value="9" desc="预计今日全部处理" />
    </div>
  </section>
</template>

<script setup lang="ts">
import LottieHero from '@/components/home/LottieHero.vue'
import StatCard from '@/components/home/StatCard.vue'
</script>

<style scoped>
.home-view {
  display: grid;
  gap: 16px;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  padding: 22px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 240, 228, 0.82));
}

.intro h2 {
  margin: 0;
  font-size: clamp(26px, 4vw, 44px);
}

.intro p {
  margin: 12px 0 18px;
  line-height: 1.8;
  color: var(--text-sub);
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 960px) {
  .hero {
    grid-template-columns: 1fr;
  }

  .stats {
    grid-template-columns: 1fr;
  }
}
</style>
