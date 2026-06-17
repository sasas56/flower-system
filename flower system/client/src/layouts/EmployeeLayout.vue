<template>
  <div class="role-layout">
    <header class="layout-header">
      <div class="header-left">
        <span class="logo-icon">🌸</span>
        <span class="system-name">花店零售管理系统</span>
      </div>
      <div class="header-right">
        <span class="user-info">员工：{{ userStore.userInfo?.name }}（工号：{{ userStore.userInfo?.id }}）</span>
        <el-avatar :size="32" class="user-avatar"><el-icon><User /></el-icon></el-avatar>
        <span class="divider">|</span>
        <a class="logout-btn" @click="handleLogout">退出</a>
      </div>
    </header>
    <div class="layout-body">
      <aside class="layout-sidebar">
        <el-menu :default-active="activeMenu" :default-openeds="openedMenus" background-color="#2c2c54" text-color="rgba(255,255,255,0.75)" active-text-color="#fff" router>
          <el-menu-item index="/employee/dashboard"><el-icon><Monitor /></el-icon><span>操作中心</span></el-menu-item>
          <el-sub-menu index="cashier">
            <template #title><el-icon><ShoppingCart /></el-icon><span>订单收银管理</span></template>
            <el-menu-item index="/employee/cashier">线下开单收银</el-menu-item>
            <el-menu-item index="/employee/order-status">订单状态更新</el-menu-item>
            <el-menu-item index="/employee/refund">退款订单处理</el-menu-item>
            <el-menu-item index="/employee/receipt">销售小票打印</el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="stock">
            <template #title><el-icon><Box /></el-icon><span>商品库存维护</span></template>
            <el-menu-item index="/employee/product-query">商品信息查询</el-menu-item>
            <el-menu-item index="/employee/stock-adjust">库存数量调整</el-menu-item>
            <el-menu-item index="/employee/listing">商品上下架操作</el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="personal">
            <template #title><el-icon><User /></el-icon><span>个人中心</span></template>
            <el-menu-item index="/employee/password">登录密码修改</el-menu-item>
            <el-menu-item index="/employee/profile">个人工作信息查看</el-menu-item>
          </el-sub-menu>
        </el-menu>
      </aside>
      <main class="layout-main">
        <div v-if="route.meta.parent" class="breadcrumb-bar">{{ route.meta.parent }} / <span class="current">{{ route.meta.title }}</span></div>
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const activeMenu = computed(() => route.path)
const openedMenus = computed(() => {
  const p = route.meta.parent
  if (p === '订单收银管理') return ['cashier']
  if (p === '商品库存维护') return ['stock']
  if (p === '个人中心') return ['personal']
  return []
})

function handleLogout() {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' }).then(() => {
    userStore.logout()
    router.push('/login')
  }).catch(() => {})
}
</script>

<style scoped>
.role-layout { min-height: 100vh; display: flex; flex-direction: column; }
.layout-header { height: 56px; background: #2c2c54; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; color: #fff; }
.header-left { display: flex; align-items: center; gap: 10px; }
.logo-icon { font-size: 22px; }
.system-name { font-size: 18px; font-weight: 600; }
.header-right { display: flex; align-items: center; gap: 12px; font-size: 14px; }
.user-avatar { background: #6c5ce7; }
.divider { color: rgba(255,255,255,0.3); }
.logout-btn { color: rgba(255,255,255,0.85); cursor: pointer; }
.layout-body { display: flex; flex: 1; overflow: hidden; }
.layout-sidebar { width: 220px; background: #2c2c54; flex-shrink: 0; overflow-y: auto; }
.layout-sidebar :deep(.el-menu) { border-right: none; }
.layout-sidebar :deep(.el-menu-item.is-active) { background: #6c5ce7 !important; }
.layout-main { flex: 1; padding: 20px; overflow-y: auto; background: #f0f2f5; }
</style>
