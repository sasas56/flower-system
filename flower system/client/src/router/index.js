import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: () => import('@/views/login/Login.vue') },
  {
    path: '/owner',
    component: () => import('@/layouts/OwnerLayout.vue'),
    meta: { role: 'owner' },
    children: [
      { path: '', redirect: '/owner/dashboard' },
      { path: 'dashboard', component: () => import('@/views/owner/Dashboard.vue'), meta: { title: '操作中心' } },
      { path: 'products', component: () => import('@/views/owner/Products.vue'), meta: { title: '商品信息管理', parent: '基础数据维护' } },
      { path: 'employees', component: () => import('@/views/owner/Employees.vue'), meta: { title: '员工账号管理', parent: '基础数据维护' } },
      { path: 'categories', component: () => import('@/views/owner/Categories.vue'), meta: { title: '商品分类管理', parent: '基础数据维护' } },
      { path: 'orders', component: () => import('@/views/owner/Orders.vue'), meta: { title: '全量订单查询', parent: '业务数据查询' } },
      { path: 'sales-records', component: () => import('@/views/owner/SalesRecords.vue'), meta: { title: '销售记录查询', parent: '业务数据查询' } },
      { path: 'inventory', component: () => import('@/views/owner/Inventory.vue'), meta: { title: '库存状态查询', parent: '业务数据查询' } },
      { path: 'sales-stats', component: () => import('@/views/owner/SalesStats.vue'), meta: { title: '商品销量统计', parent: '销售统计报表' } },
      { path: 'revenue-stats', component: () => import('@/views/owner/RevenueStats.vue'), meta: { title: '营收金额统计', parent: '销售统计报表' } },
      { path: 'profile', component: () => import('@/views/owner/Profile.vue'), meta: { title: '个人信息查看', parent: '个人中心' } },
      { path: 'password', component: () => import('@/views/owner/Password.vue'), meta: { title: '密码修改', parent: '个人中心' } }
    ]
  },
  {
    path: '/employee',
    component: () => import('@/layouts/EmployeeLayout.vue'),
    meta: { role: 'employee' },
    children: [
      { path: '', redirect: '/employee/dashboard' },
      { path: 'dashboard', component: () => import('@/views/employee/Dashboard.vue'), meta: { title: '操作中心' } },
      { path: 'cashier', component: () => import('@/views/employee/Cashier.vue'), meta: { title: '线下开单收银', parent: '订单收银管理' } },
      { path: 'order-status', component: () => import('@/views/employee/OrderStatus.vue'), meta: { title: '订单状态更新', parent: '订单收银管理' } },
      { path: 'refund', component: () => import('@/views/employee/Refund.vue'), meta: { title: '退款订单处理', parent: '订单收银管理' } },
      { path: 'receipt', component: () => import('@/views/employee/Receipt.vue'), meta: { title: '销售小票打印', parent: '订单收银管理' } },
      { path: 'product-query', component: () => import('@/views/employee/ProductQuery.vue'), meta: { title: '商品信息查询', parent: '商品库存维护' } },
      { path: 'stock-adjust', component: () => import('@/views/employee/StockAdjust.vue'), meta: { title: '库存数量调整', parent: '商品库存维护' } },
      { path: 'listing', component: () => import('@/views/employee/Listing.vue'), meta: { title: '商品上下架操作', parent: '商品库存维护' } },
      { path: 'password', component: () => import('@/views/employee/Password.vue'), meta: { title: '登录密码修改', parent: '个人中心' } },
      { path: 'profile', component: () => import('@/views/employee/Profile.vue'), meta: { title: '个人工作信息查看', parent: '个人中心' } }
    ]
  },
  {
    path: '/customer',
    component: () => import('@/layouts/CustomerLayout.vue'),
    meta: { role: 'customer' },
    children: [
      { path: '', redirect: '/customer/home' },
      { path: 'home', component: () => import('@/views/customer/Home.vue'), meta: { title: '推荐花束查看' } },
      { path: 'browse', component: () => import('@/views/customer/Browse.vue'), meta: { title: '分类鲜花浏览' } },
      { path: 'price-query', component: () => import('@/views/customer/PriceQuery.vue'), meta: { title: '价格库存查询' } },
      { path: 'cart', component: () => import('@/views/customer/Cart.vue'), meta: { title: '购物车结算' } },
      { path: 'orders/pending', component: () => import('@/views/customer/OrdersPending.vue'), meta: { title: '待付款订单' } },
      { path: 'orders/progress', component: () => import('@/views/customer/OrdersProgress.vue'), meta: { title: '进行中订单' } },
      { path: 'orders/history', component: () => import('@/views/customer/OrdersHistory.vue'), meta: { title: '历史订单查询' } },
      { path: 'profile', component: () => import('@/views/customer/Profile.vue'), meta: { title: '个人信息修改' } },
      { path: 'password', component: () => import('@/views/customer/Password.vue'), meta: { title: '登录密码修改' } }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null')

  if (to.path === '/login') { next(); return }
  if (!token || !userInfo) { next('/login'); return }

  const rolePrefix = to.path.split('/')[1]
  if (['owner', 'employee', 'customer'].includes(rolePrefix) && rolePrefix !== userInfo.role) {
    next('/login')
    return
  }
  next()
})

export default router
