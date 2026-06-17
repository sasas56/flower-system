<template>
  <div>
    <div v-if="pageTitle" class="page-title">{{ pageTitle }}</div>
    <div class="search-bar" v-if="showSearch">
      <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" />
      <el-select v-if="!statusFilter" v-model="query.status" clearable placeholder="订单状态" style="width:130px">
        <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s" />
      </el-select>
      <el-button type="primary" @click="fetchData">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <div v-if="!orders.length" class="empty"><el-empty description="暂无订单" /></div>

    <div v-for="order in orders" :key="order.ono" class="order-card">
      <div class="order-head">
        <span>订单号：{{ order.ono }}</span>
        <span>{{ order.ordertime }}</span>
        <el-tag :type="statusType(order.status)" size="small">{{ order.status }}</el-tag>
      </div>
      <div class="order-body">
        <div class="product-names">{{ order.product_names || '—' }}</div>
        <div class="order-amount">¥ {{ order.totalmoney?.toFixed(2) }}</div>
      </div>
      <div class="order-foot">
        <el-button v-if="order.status==='待付款'" type="primary" size="small" @click="payOrder(order)">立即支付</el-button>
        <el-button v-if="order.status==='待付款'" size="small" @click="cancelOrder(order)">取消订单</el-button>
        <el-button v-if="['已完成','已发货'].includes(order.status)" size="small" @click="applyRefund(order)">申请退款</el-button>
        <el-button link type="primary" @click="showDetail(order)">查看详情</el-button>
      </div>
    </div>

    <el-pagination v-if="total > query.pageSize" layout="prev, pager, next" :total="total" v-model:current-page="query.page" :page-size="query.pageSize" @current-change="fetchData" />

    <el-dialog v-model="detailVisible" title="订单详情" width="760px">
      <template v-if="orderDetail">
        <el-row :gutter="20">
          <el-col :span="14">
            <h4>收货信息</h4>
            <p>姓名：{{ orderDetail.customer_name }} | 电话：{{ maskPhone(orderDetail.cphone) }}</p>
            <p>地址：{{ orderDetail.caddress }}</p>
            <el-table :data="orderDetail.items" border size="small" style="margin-top:12px">
              <el-table-column prop="gname" label="商品" /><el-table-column prop="gprice" label="单价" width="80" />
              <el-table-column prop="quantity" label="数量" width="60" /><el-table-column label="小计" width="80">
                <template #default="{ row }">{{ row.subtotal?.toFixed(2) }}</template>
              </el-table-column>
            </el-table>
            <div class="detail-total">合计：¥ {{ orderDetail.totalmoney?.toFixed(2) }}</div>
          </el-col>
          <el-col :span="10">
            <h4>订单进度</h4>
            <el-steps direction="vertical" :active="stepActive" finish-status="success">
              <el-step title="已下单" :description="orderDetail.ordertime" />
              <el-step title="已支付" :description="orderDetail.paytime || '待支付'" />
              <el-step title="已发货" :description="shipDesc" />
              <el-step title="已完成" :description="completeDesc" />
            </el-steps>
            <div v-if="orderDetail.paymethod" style="margin-top:16px">
              <p>支付方式：{{ orderDetail.paymethod }}</p>
            </div>
          </el-col>
        </el-row>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { customerApi } from '@/api'
import { useUserStore } from '@/store/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  statusFilter: { type: String, default: '' },
  inProgress: { type: Boolean, default: false },
  historyMode: { type: Boolean, default: false },
  showSearch: { type: Boolean, default: true }
})

const route = useRoute()
const userStore = useUserStore()
const orders = ref([])
const total = ref(0)
const dateRange = ref(null)
const detailVisible = ref(false)
const orderDetail = ref(null)

const query = reactive({ cno: userStore.userInfo?.id, status: props.statusFilter, page: 1, pageSize: 10, startDate: '', endDate: '' })
const statusOptions = ['待付款', '待发货', '已发货', '已完成', '已取消', '退款中', '已退款']

const pageTitle = computed(() => {
  if (props.inProgress) return '进行中订单'
  if (props.historyMode) return '历史订单查询'
  if (props.statusFilter === '待付款') return '待付款订单'
  return '我的订单'
})

const stepActive = computed(() => {
  const s = orderDetail.value?.status
  if (s === '待付款') return 0
  if (s === '待发货') return 1
  if (s === '已发货') return 2
  if (s === '已完成') return 4
  return 1
})
const shipDesc = computed(() => ['已发货','已完成'].includes(orderDetail.value?.status) ? '商品已发出' : '等待发货')
const completeDesc = computed(() => orderDetail.value?.status === '已完成' ? '订单已完成' : '等待完成')

function statusType(s) {
  return { '已完成':'success','待付款':'warning','待发货':'primary','已发货':'info','已取消':'info','退款中':'danger','已退款':'danger' }[s] || ''
}
function maskPhone(p) { return p ? p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '' }

async function fetchData() {
  const params = { ...query, cno: userStore.userInfo.id }
  if (props.inProgress) {
    params.inProgress = 'true'
    delete params.status
  } else if (props.historyMode) {
    params.status = query.status || ''
  } else {
    params.status = props.statusFilter || query.status
  }
  if (dateRange.value) { params.startDate = dateRange.value[0]; params.endDate = dateRange.value[1] }
  else { params.startDate = ''; params.endDate = '' }
  const res = await customerApi.getOrders(params)
  orders.value = res.data.list
  total.value = res.data.total
}

function resetQuery() { dateRange.value = null; query.status = props.statusFilter; query.page = 1; fetchData() }

async function payOrder(order) {
  await ElMessageBox.confirm(`确认支付 ¥${order.totalmoney?.toFixed(2)} 吗？`, '支付确认')
  await customerApi.payOrder(order.ono, { cno: userStore.userInfo.id, paymethod: '在线支付' })
  ElMessage.success('支付成功')
  fetchData()
}

async function cancelOrder(order) {
  await ElMessageBox.confirm('确定取消该订单吗？', '提示', { type: 'warning' })
  await customerApi.cancelOrder(order.ono, { cno: userStore.userInfo.id })
  ElMessage.success('订单已取消')
  fetchData()
}

async function applyRefund(order) {
  await ElMessageBox.confirm('确定申请退款吗？', '提示', { type: 'warning' })
  await customerApi.applyRefund(order.ono, { cno: userStore.userInfo.id })
  ElMessage.success('退款申请已提交')
  fetchData()
}

async function showDetail(order) {
  const res = await customerApi.getOrderDetail(order.ono, userStore.userInfo.id)
  orderDetail.value = res.data
  detailVisible.value = true
}

onMounted(() => {
  fetchData()
  if (route.query.ono) {
    customerApi.getOrderDetail(route.query.ono, userStore.userInfo.id).then(res => {
      orderDetail.value = res.data
      detailVisible.value = true
    })
  }
})

watch(() => [props.statusFilter, props.inProgress, props.historyMode], () => { query.page = 1; fetchData() })
</script>

<style scoped>
.page-title { font-size:18px; font-weight:600; color:#2c2c54; margin-bottom:16px; }
.search-bar { display:flex; gap:10px; margin-bottom:16px; background:#fff; padding:14px; border-radius:8px; }
.order-card { background:#fff; border-radius:8px; padding:16px 20px; margin-bottom:12px; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
.order-head { display:flex; gap:20px; align-items:center; font-size:13px; color:#666; padding-bottom:12px; border-bottom:1px solid #f0f0f0; }
.order-body { display:flex; justify-content:space-between; align-items:center; padding:14px 0; }
.product-names { color:#333; font-size:14px; }
.order-amount { color:#f5222d; font-size:18px; font-weight:600; }
.order-foot { display:flex; gap:8px; justify-content:flex-end; }
.detail-total { text-align:right; margin-top:12px; color:#f5222d; font-size:18px; font-weight:600; }
</style>
