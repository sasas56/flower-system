<template>
  <div class="dashboard">
    <div class="welcome-section">
      <div class="welcome-text">
        <h2>欢迎回来，{{ userStore.userInfo?.name || '庄店长' }}</h2>
        <p>祝您工作顺利！请从左侧菜单选择功能开始操作。</p>
      </div>
      <div class="welcome-illustration">🏪</div>
    </div>

    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6" v-for="item in statCards" :key="item.title">
        <div class="stat-card" :style="{ borderTop: `3px solid ${item.color}` }">
          <div class="stat-icon" :style="{ background: item.bg }">
            <el-icon :size="24" :color="item.color"><component :is="item.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-title">{{ item.title }}</div>
            <div class="stat-value">{{ item.value }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <div class="page-card">
          <h3 class="card-title">快捷入口</h3>
          <div class="quick-links">
            <div v-for="link in quickLinks" :key="link.path" class="quick-item" @click="$router.push(link.path)">
              <div class="quick-icon" :style="{ background: link.bg }">
                <el-icon :size="22" color="#fff"><component :is="link.icon" /></el-icon>
              </div>
              <span>{{ link.title }}</span>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="page-card">
          <h3 class="card-title">系统概览</h3>
          <div class="overview-list">
            <div class="overview-item">
              <span>在售商品数</span>
              <strong>{{ dashboard.totalGoods }} 个</strong>
            </div>
            <div class="overview-item">
              <span>历史订单总数</span>
              <strong>{{ dashboard.totalOrders }} 笔</strong>
            </div>
            <div class="overview-item">
              <span>库存预警商品</span>
              <strong class="warning">{{ dashboard.lowStock }} 个</strong>
            </div>
            <div class="overview-item">
              <span>本月营收</span>
              <strong class="money">¥ {{ dashboard.monthRevenue?.toFixed(2) }}</strong>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ownerApi } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const dashboard = ref({ todayOrders: 0, todayAmount: 0, totalGoods: 0, totalOrders: 0, lowStock: 0, monthRevenue: 0 })

const statCards = ref([
  { title: '今日订单数', value: '0 单', icon: 'Document', color: '#409eff', bg: '#ecf5ff' },
  { title: '今日销售金额', value: '¥ 0.00', icon: 'Wallet', color: '#67c23a', bg: '#f0f9eb' },
  { title: '在售商品数', value: '0 个', icon: 'Goods', color: '#e6a23c', bg: '#fdf6ec' },
  { title: '本月营收', value: '¥ 0.00', icon: 'TrendCharts', color: '#6c5ce7', bg: '#f0edff' }
])

const quickLinks = [
  { title: '商品管理', path: '/owner/products', icon: 'Goods', bg: '#6c5ce7' },
  { title: '订单查询', path: '/owner/orders', icon: 'List', bg: '#409eff' },
  { title: '库存查询', path: '/owner/inventory', icon: 'Box', bg: '#67c23a' },
  { title: '销量统计', path: '/owner/sales-stats', icon: 'DataAnalysis', bg: '#e6a23c' },
  { title: '员工管理', path: '/owner/employees', icon: 'User', bg: '#f56c6c' },
  { title: '分类管理', path: '/owner/categories', icon: 'Menu', bg: '#909399' }
]

onMounted(async () => {
  const res = await ownerApi.getDashboard()
  dashboard.value = res.data
  statCards.value[0].value = `${res.data.todayOrders} 单`
  statCards.value[1].value = `¥ ${res.data.todayAmount?.toFixed(2)}`
  statCards.value[2].value = `${res.data.totalGoods} 个`
  statCards.value[3].value = `¥ ${res.data.monthRevenue?.toFixed(2)}`
})
</script>

<style scoped>
.welcome-section {
  background: #fff;
  border-radius: 8px;
  padding: 32px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
}

.welcome-text h2 {
  font-size: 24px;
  color: #2c2c54;
  margin-bottom: 8px;
}

.welcome-text p {
  color: #999;
  font-size: 14px;
}

.welcome-illustration {
  font-size: 80px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-title {
  font-size: 13px;
  color: #999;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 22px;
  font-weight: 600;
  color: #2c2c54;
}

.card-title {
  font-size: 16px;
  color: #2c2c54;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.quick-links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 12px;
  border-radius: 8px;
  transition: background 0.2s;
}

.quick-item:hover {
  background: #f5f5f5;
}

.quick-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-item span {
  font-size: 13px;
  color: #666;
}

.overview-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.overview-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 6px;
  font-size: 14px;
}

.overview-item .warning { color: #e6a23c; }
.overview-item .money { color: #f5222d; }
</style>
