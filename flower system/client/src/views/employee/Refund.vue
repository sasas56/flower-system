<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true">
        <el-form-item label="订单编号"><el-input v-model="query.ono" clearable style="width:180px" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">查询</el-button>
          <el-button @click="fetchRefund">仅看退款中</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="ono" label="订单编号" width="170" />
        <el-table-column prop="customer_name" label="顾客" width="100" />
        <el-table-column prop="ordertime" label="下单时间" width="170" />
        <el-table-column prop="totalmoney" label="退款金额(元)" width="120" align="right">
          <template #default="{ row }"><span style="color:#f5222d">{{ row.totalmoney?.toFixed(2) }}</span></template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }"><el-tag type="danger" size="small">{{ row.status }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status==='退款中'" link type="primary" @click="handleRefund(row)">确认退款</el-button>
            <el-button v-if="row.status==='退款中'" link @click="rejectRefund(row)">拒绝退款</el-button>
            <el-button link @click="showDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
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
const query = reactive({ eno: userStore.userInfo?.id, ono: '', status: '退款中', page: 1, pageSize: 20 })
const tableData = ref([])
const detailVisible = ref(false)
const orderDetail = ref(null)

async function fetchData() { query.status = '退款中'; const res = await employeeApi.getOrders(query); tableData.value = res.data.list }
async function fetchRefund() { await fetchData() }

async function handleRefund(row) {
  await ElMessageBox.confirm(`确认退款 ¥${row.totalmoney?.toFixed(2)} 并恢复库存？`, '退款确认', { type: 'warning' })
  await employeeApi.refundOrder(row.ono, { eno: userStore.userInfo.id })
  ElMessage.success('退款处理完成')
  fetchData()
}

async function rejectRefund(row) {
  await employeeApi.updateOrderStatus(row.ono, { status: '已完成', eno: userStore.userInfo.id })
  ElMessage.success('已拒绝退款，订单恢复为已完成')
  fetchData()
}

async function showDetail(row) {
  const res = await employeeApi.getOrderDetail(row.ono)
  orderDetail.value = res.data
  detailVisible.value = true
}

onMounted(fetchData)
</script>
