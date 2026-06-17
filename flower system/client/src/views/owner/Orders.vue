<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="订单编号">
          <el-input v-model="query.ono" placeholder="请输入订单编号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="顾客姓名">
          <el-input v-model="query.cname" placeholder="请输入顾客姓名" clearable style="width: 140px" />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 130px">
            <el-option v-for="s in statusList" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="下单时间">
          <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始" end-placeholder="结束" value-format="YYYY-MM-DD" style="width: 260px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="ono" label="订单编号" width="170" />
        <el-table-column prop="customer_name" label="顾客" width="100" />
        <el-table-column prop="employee_name" label="负责员工" width="100" />
        <el-table-column prop="ordertime" label="下单时间" width="170" />
        <el-table-column prop="totalmoney" label="总金额(元)" width="120" align="right">
          <template #default="{ row }"><span style="color:#f5222d">{{ row.totalmoney?.toFixed(2) }}</span></template>
        </el-table-column>
        <el-table-column prop="status" label="订单状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="paymethod" label="支付方式" width="100" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="showDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <span class="page-info">共 {{ total }} 条记录</span>
        <el-pagination v-model:current-page="query.page" v-model:page-size="query.pageSize" :total="total" layout="prev, pager, next" @current-change="fetchData" @size-change="fetchData" />
      </div>
    </div>

    <el-dialog v-model="detailVisible" title="订单详情" width="700px">
      <template v-if="orderDetail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单编号">{{ orderDetail.ono }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="statusType(orderDetail.status)" size="small">{{ orderDetail.status }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="顾客">{{ orderDetail.customer_name }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ orderDetail.cphone }}</el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="2">{{ orderDetail.caddress }}</el-descriptions-item>
          <el-descriptions-item label="负责员工">{{ orderDetail.employee_name }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{ orderDetail.ordertime }}</el-descriptions-item>
          <el-descriptions-item label="支付方式">{{ orderDetail.paymethod || '-' }}</el-descriptions-item>
          <el-descriptions-item label="支付时间">{{ orderDetail.paytime || '-' }}</el-descriptions-item>
        </el-descriptions>
        <h4 style="margin: 16px 0 8px">商品明细</h4>
        <el-table :data="orderDetail.items" border size="small">
          <el-table-column prop="gname" label="商品名称" />
          <el-table-column prop="gtype" label="分类" width="80" />
          <el-table-column prop="gprice" label="单价" width="90" align="right">
            <template #default="{ row }">{{ row.gprice?.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="70" align="center" />
          <el-table-column prop="subtotal" label="小计" width="90" align="right">
            <template #default="{ row }">{{ row.subtotal?.toFixed(2) }}</template>
          </el-table-column>
        </el-table>
        <div class="order-total">订单总金额：<span>¥ {{ orderDetail.totalmoney?.toFixed(2) }}</span></div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ownerApi } from '@/api'

const statusList = ['待付款', '已完成', '已取消', '已退款']
const query = reactive({ ono: '', cname: '', status: '', startDate: '', endDate: '', page: 1, pageSize: 10 })
const dateRange = ref(null)
const tableData = ref([])
const total = ref(0)
const detailVisible = ref(false)
const orderDetail = ref(null)

function statusType(s) {
  return { '已完成': 'success', '待付款': 'warning', '已取消': 'info', '已退款': 'danger' }[s] || ''
}

async function fetchData() {
  if (dateRange.value) {
    query.startDate = dateRange.value[0]
    query.endDate = dateRange.value[1]
  } else {
    query.startDate = ''
    query.endDate = ''
  }
  const res = await ownerApi.getOrders(query)
  tableData.value = res.data.list
  total.value = res.data.total
}

function handleSearch() { query.page = 1; fetchData() }
function handleReset() {
  dateRange.value = null
  Object.assign(query, { ono: '', cname: '', status: '', startDate: '', endDate: '', page: 1 })
  fetchData()
}

async function showDetail(row) {
  const res = await ownerApi.getOrderDetail(row.ono)
  orderDetail.value = res.data
  detailVisible.value = true
}

onMounted(fetchData)
</script>

<style scoped>
.page-info { font-size: 13px; color: #999; }
.order-total { text-align: right; margin-top: 12px; font-size: 14px; }
.order-total span { color: #f5222d; font-size: 18px; font-weight: 600; }
</style>
