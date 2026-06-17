<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="订单编号"><el-input v-model="query.ono" clearable style="width:180px" /></el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="query.status" clearable placeholder="全部" style="width:130px">
            <el-option v-for="s in ['待付款','待发货','已发货','已完成','已取消','退款中']" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item><el-button type="primary" @click="fetchData">查询</el-button></el-form-item>
      </el-form>
    </div>
    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="ono" label="订单编号" width="170" />
        <el-table-column prop="customer_name" label="顾客" width="100" />
        <el-table-column prop="ordertime" label="下单时间" width="170" />
        <el-table-column prop="totalmoney" label="金额(元)" width="110" align="right">
          <template #default="{ row }"><span style="color:#f5222d">{{ row.totalmoney?.toFixed(2) }}</span></template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }"><el-tag :type="statusType(row.status)" size="small">{{ row.status }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status==='待发货'" link type="primary" @click="updateStatus(row,'已发货')">确认发货</el-button>
            <el-button v-if="row.status==='已发货'" link type="success" @click="updateStatus(row,'已完成')">确认完成</el-button>
            <el-button v-if="row.status==='待付款'" link type="danger" @click="updateStatus(row,'已取消')">取消订单</el-button>
            <el-button link @click="showDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination layout="prev, pager, next" :total="total" v-model:current-page="query.page" :page-size="10" @current-change="fetchData" style="margin-top:16px" />
    </div>
    <OrderDetailDialog v-model="detailVisible" :order="orderDetail" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { employeeApi } from '@/api'
import { useUserStore } from '@/store/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import OrderDetailDialog from '@/components/OrderDetailDialog.vue'

const userStore = useUserStore()
const query = reactive({ eno: userStore.userInfo?.id, ono: '', status: '', page: 1, pageSize: 10 })
const tableData = ref([])
const total = ref(0)
const detailVisible = ref(false)
const orderDetail = ref(null)

function statusType(s) {
  return { '已完成':'success','待付款':'warning','待发货':'primary','已发货':'info','已取消':'info','退款中':'danger' }[s] || ''
}

async function fetchData() {
  const res = await employeeApi.getOrders(query)
  tableData.value = res.data.list
  total.value = res.data.total
}

async function updateStatus(row, status) {
  const action = { '已发货':'发货', '已完成':'完成', '已取消':'取消' }[status]
  await ElMessageBox.confirm(`确定${action}订单 ${row.ono} 吗？`, '提示', { type: 'warning' })
  await employeeApi.updateOrderStatus(row.ono, { status, eno: userStore.userInfo.id })
  ElMessage.success('状态已更新')
  fetchData()
}

async function showDetail(row) {
  const res = await employeeApi.getOrderDetail(row.ono)
  orderDetail.value = res.data
  detailVisible.value = true
}

onMounted(fetchData)
</script>
