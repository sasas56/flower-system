<template>
  <div>
    <div class="welcome-section">
      <div>
        <h2>欢迎回来，{{ userStore.userInfo?.name }}</h2>
        <p>祝您工作顺利！</p>
      </div>
    </div>
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6" v-for="item in statCards" :key="item.title">
        <div class="stat-card" :style="{ borderTop: `3px solid ${item.color}` }">
          <div class="stat-icon" :style="{ background: item.bg }"><el-icon :size="24" :color="item.color"><component :is="item.icon" /></el-icon></div>
          <div class="stat-info">
            <div class="stat-title">{{ item.title }}</div>
            <div class="stat-value">{{ item.value }}</div>
            <div v-if="item.sub" class="stat-sub">{{ item.sub }}</div>
          </div>
        </div>
      </el-col>
    </el-row>
    <el-row :gutter="20" style="margin-top:20px">
      <el-col :span="12">
        <div class="page-card">
          <h3 class="card-title">待办事项</h3>
          <div class="todo-list">
            <div class="todo-item" @click="$router.push('/employee/refund')">
              <span>待处理退款订单</span>
              <strong class="red">{{ dash.refundPending || 0 }} 笔</strong>
            </div>
            <div class="todo-item" @click="$router.push('/employee/stock-adjust')">
              <span>库存预警商品</span>
              <strong class="orange">{{ dash.lowStock || 0 }} 个</strong>
            </div>
            <div class="todo-item" @click="$router.push('/employee/order-status')">
              <span>待更新订单</span>
              <strong class="blue">{{ dash.pendingOrders || 0 }} 笔</strong>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="page-card">
          <h3 class="card-title">快捷入口</h3>
          <div class="quick-links">
            <div v-for="link in quickLinks" :key="link.path" class="quick-item" @click="$router.push(link.path)">
              <div class="quick-icon" :style="{ background: link.bg }"><el-icon :size="22" color="#fff"><component :is="link.icon" /></el-icon></div>
              <span>{{ link.title }}</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { employeeApi } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const dash = ref({})
const statCards = ref([
  { title: '今日订单数', value: '0 单', sub: '', icon: 'Document', color: '#409eff', bg: '#ecf5ff' },
  { title: '今日销售金额', value: '¥ 0.00', sub: '', icon: 'Wallet', color: '#67c23a', bg: '#f0f9eb' },
  { title: '今日退款金额', value: '¥ 0.00', sub: '', icon: 'RefreshLeft', color: '#e6a23c', bg: '#fdf6ec' },
  { title: '在售商品数', value: '0 个', sub: '', icon: 'Goods', color: '#6c5ce7', bg: '#f0edff' }
])
const quickLinks = [
  { title: '线下收银', path: '/employee/cashier', icon: 'ShoppingCart', bg: '#409eff' },
  { title: '订单状态', path: '/employee/order-status', icon: 'List', bg: '#67c23a' },
  { title: '退款处理', path: '/employee/refund', icon: 'RefreshLeft', bg: '#e6a23c' },
  { title: '小票打印', path: '/employee/receipt', icon: 'Printer', bg: '#6c5ce7' },
  { title: '商品查询', path: '/employee/product-query', icon: 'Search', bg: '#00b894' },
  { title: '库存调整', path: '/employee/stock-adjust', icon: 'Box', bg: '#0984e3' },
  { title: '上下架', path: '/employee/listing', icon: 'Switch', bg: '#fdcb6e' }
]

onMounted(async () => {
  const eno = userStore.userInfo?.id
  const res = await employeeApi.getDashboard(eno)
  dash.value = res.data
  statCards.value[0].value = `${res.data.todayOrders} 单`
  statCards.value[1].value = `¥ ${res.data.todayAmount?.toFixed(2)}`
  statCards.value[2].value = `¥ ${res.data.todayRefund?.toFixed(2)}`
  statCards.value[3].value = `${res.data.onSaleGoods} 个`
})
</script>

<style scoped>
.welcome-section { background:#fff; border-radius:8px; padding:28px 32px; margin-bottom:20px; box-shadow:0 1px 4px rgba(0,0,0,0.08); }
.welcome-section h2 { font-size:24px; color:#2c2c54; margin-bottom:6px; }
.welcome-section p { color:#999; }
.stat-card { background:#fff; border-radius:8px; padding:20px; display:flex; gap:16px; box-shadow:0 1px 4px rgba(0,0,0,0.08); }
.stat-icon { width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center; }
.stat-title { font-size:13px; color:#999; }
.stat-value { font-size:22px; font-weight:600; color:#2c2c54; }
.card-title { font-size:16px; margin-bottom:16px; color:#2c2c54; }
.todo-item { display:flex; justify-content:space-between; padding:14px 16px; background:#fafafa; border-radius:6px; margin-bottom:10px; cursor:pointer; }
.todo-item:hover { background:#f0f0f0; }
.red { color:#f5222d; } .orange { color:#e6a23c; } .blue { color:#409eff; }
.quick-links { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; }
.quick-item { display:flex; flex-direction:column; align-items:center; gap:8px; cursor:pointer; padding:10px; border-radius:8px; }
.quick-item:hover { background:#f5f5f5; }
.quick-icon { width:44px; height:44px; border-radius:50%; display:flex; align-items:center; justify-content:center; }
.quick-item span { font-size:12px; color:#666; }
</style>
