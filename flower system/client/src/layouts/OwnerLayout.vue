<template>
  <div class="owner-layout">
    <header class="layout-header">
      <div class="header-left">
        <span class="logo-icon">🌸</span>
        <span class="system-name">花店零售管理系统</span>
      </div>
      <div class="header-right">
        <span class="user-info">店主：{{ userStore.userInfo?.name || '庄店长' }}</span>
        <el-avatar :size="32" class="user-avatar">
          <el-icon><User /></el-icon>
        </el-avatar>
        <span class="divider">|</span>
        <a class="logout-btn" @click="handleLogout">退出</a>
      </div>
    </header>

    <div class="layout-body">
      <aside class="layout-sidebar">
        <el-menu
          v-model:openeds="openeds"
          :default-active="activeMenu"
          background-color="#2c2c54"
          text-color="rgba(255,255,255,0.75)"
          active-text-color="#fff"
          router
        >
          <el-menu-item index="/owner/dashboard">
            <el-icon><Monitor /></el-icon>
            <span>操作中心</span>
          </el-menu-item>

          <el-sub-menu index="basic">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>基础数据维护</span>
            </template>
            <el-menu-item index="/owner/products">商品信息管理</el-menu-item>
            <el-menu-item index="/owner/employees">员工账号管理</el-menu-item>
            <el-menu-item index="/owner/categories">商品分类管理</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="query">
            <template #title>
              <el-icon><Search /></el-icon>
              <span>业务数据查询</span>
            </template>
            <el-menu-item index="/owner/orders">全量订单查询</el-menu-item>
            <el-menu-item index="/owner/sales-records">销售记录查询</el-menu-item>
            <el-menu-item index="/owner/inventory">库存状态查询</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="stats">
            <template #title>
              <el-icon><DataAnalysis /></el-icon>
              <span>销售统计报表</span>
            </template>
            <el-menu-item index="/owner/sales-stats">商品销量统计</el-menu-item>
            <el-menu-item index="/owner/revenue-stats">营收金额统计</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="personal">
            <template #title>
              <el-icon><User /></el-icon>
              <span>个人中心</span>
            </template>
            <el-menu-item index="/owner/password">密码修改</el-menu-item>
            <el-menu-item index="/owner/profile">个人信息查看</el-menu-item>
          </el-sub-menu>
        </el-menu>
      </aside>

      <main class="layout-main">
        <div v-if="route.meta.parent" class="breadcrumb-bar">
          {{ route.meta.parent }} / <span class="current">{{ route.meta.title }}</span>
        </div>
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ownerApi } from '@/api'
import { ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)
const openeds = ref([])

const parentMenuMap = {
  '基础数据维护': 'basic',
  '业务数据查询': 'query',
  '销售统计报表': 'stats',
  '个人中心': 'personal'
}

watch(
  () => route.meta.parent,
  (parent) => {
    const key = parentMenuMap[parent]
    if (key && !openeds.value.includes(key)) {
      openeds.value = [...openeds.value, key]
    }
  },
  { immediate: true }
)

onMounted(async () => {
  const id = userStore.userInfo?.id || 'O001'
  try {
    const res = await ownerApi.getProfile(id)
    if (res.data?.oname && userStore.userInfo) {
      userStore.setUser({ ...userStore.userInfo, name: res.data.oname }, userStore.token)
    }
  } catch {}
})

function handleLogout() {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' }).then(() => {
    userStore.logout()
    router.push('/login')
  }).catch(() => {})
}
</script>

<style scoped>
.owner-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.layout-header {
  height: 56px;
  background: #2c2c54;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  color: #fff;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  font-size: 22px;
}

.system-name {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 1px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.user-avatar {
  background: #6c5ce7;
}

.divider {
  color: rgba(255,255,255,0.3);
}

.logout-btn {
  color: rgba(255,255,255,0.85);
  cursor: pointer;
  text-decoration: none;
}

.logout-btn:hover {
  color: #fff;
}

.layout-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.layout-sidebar {
  width: 220px;
  background: #2c2c54;
  flex-shrink: 0;
  overflow-y: auto;
}

.layout-sidebar :deep(.el-menu) {
  border-right: none;
}

.layout-sidebar :deep(.el-menu-item.is-active) {
  background: #6c5ce7 !important;
  border-radius: 0;
}

.layout-sidebar :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
  color: #fff !important;
}

.layout-sidebar :deep(.el-sub-menu__title:hover),
.layout-sidebar :deep(.el-menu-item:hover) {
  background: rgba(108, 92, 231, 0.3) !important;
}

.layout-main {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #f0f2f5;
}
</style>
