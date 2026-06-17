<template>
  <div class="role-layout">
    <header class="layout-header">
      <div class="header-left">
        <span class="logo-icon">🌸</span>
        <span class="system-name">花店零售管理系统</span>
      </div>
      <div class="header-center">
        <router-link to="/customer/home" class="nav-link">首页</router-link>
        <span class="nav-divider">|</span>
        <span class="nav-brand">花之语</span>
      </div>
      <div class="header-right">
        <el-badge :value="cartCount" :hidden="!cartCount" class="cart-badge">
          <el-button circle @click="$router.push('/customer/cart')"><el-icon><ShoppingCart /></el-icon></el-button>
        </el-badge>
        <span class="user-info">顾客：{{ userStore.userInfo?.name || userStore.userInfo?.username }}</span>
        <el-avatar :size="32" class="user-avatar"><el-icon><User /></el-icon></el-avatar>
        <a class="logout-btn" @click="handleLogout">退出登录</a>
      </div>
    </header>
    <div class="layout-body">
      <aside class="layout-sidebar">
        <el-menu :default-active="activeMenu" :default-openeds="openedMenus" background-color="#2d3058" text-color="rgba(255,255,255,0.75)" active-text-color="#fff" router>
          <el-sub-menu index="browse">
            <template #title><el-icon><Goods /></el-icon><span>商品浏览</span></template>
            <el-menu-item index="/customer/browse">分类鲜花浏览</el-menu-item>
            <el-menu-item index="/customer/home">推荐花束查看</el-menu-item>
            <el-menu-item index="/customer/price-query">价格库存查询</el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="orders">
            <template #title><el-icon><List /></el-icon><span>我的订单</span></template>
            <el-menu-item index="/customer/orders/pending">待付款订单</el-menu-item>
            <el-menu-item index="/customer/orders/progress">进行中订单</el-menu-item>
            <el-menu-item index="/customer/orders/history">历史订单查询</el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="personal">
            <template #title><el-icon><User /></el-icon><span>个人中心</span></template>
            <el-menu-item index="/customer/profile">个人信息修改</el-menu-item>
            <el-menu-item index="/customer/password">登录密码修改</el-menu-item>
          </el-sub-menu>
        </el-menu>
      </aside>
      <main class="layout-main">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { useCartStore } from '@/store/cart'
import { ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()
const activeMenu = computed(() => route.path.startsWith('/customer/orders') ? route.path : route.path)
const cartCount = computed(() => cartStore.totalCount)
const openedMenus = computed(() => {
  if (route.path.includes('/orders')) return ['orders']
  if (route.path.includes('/profile') || route.path.includes('/password')) return ['personal']
  return ['browse']
})

function handleLogout() {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' }).then(() => {
    userStore.logout()
    cartStore.clear()
    router.push('/login')
  }).catch(() => {})
}
</script>

<style scoped>
.role-layout { min-height: 100vh; display: flex; flex-direction: column; }
.layout-header { height: 56px; background: #2d3058; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; color: #fff; }
.header-left, .header-center, .header-right { display: flex; align-items: center; gap: 12px; }
.logo-icon { font-size: 22px; }
.system-name { font-size: 18px; font-weight: 600; }
.nav-link { color: rgba(255,255,255,0.85); text-decoration: none; }
.nav-divider { color: rgba(255,255,255,0.3); }
.nav-brand { color: #a29bfe; }
.user-avatar { background: #7a7fdc; }
.logout-btn { color: rgba(255,255,255,0.85); cursor: pointer; margin-left: 8px; }
.cart-badge { margin-right: 8px; }
.layout-body { display: flex; flex: 1; }
.layout-sidebar { width: 220px; background: #2d3058; flex-shrink: 0; }
.layout-sidebar :deep(.el-menu) { border-right: none; }
.layout-sidebar :deep(.el-menu-item.is-active) { background: #7a7fdc !important; }
.layout-main { flex: 1; padding: 20px; overflow-y: auto; background: #f5f5f5; }
</style>
