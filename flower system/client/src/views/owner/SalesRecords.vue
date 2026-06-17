<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="订单编号">
          <el-input v-model="query.ono" placeholder="请输入订单编号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="操作员工">
          <el-input v-model="query.ename" placeholder="请输入员工姓名" clearable style="width: 140px" />
        </el-form-item>
        <el-form-item label="交易时间">
          <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始" end-placeholder="结束" value-format="YYYY-MM-DD" style="width: 260px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="summary-bar">
      <span>交易笔数：<strong>{{ summary.count || 0 }}</strong> 笔</span>
      <span>交易总额：<strong class="money">¥ {{ (summary.totalAmount || 0).toFixed(2) }}</strong></span>
    </div>

    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="ono" label="订单编号" width="170" />
        <el-table-column prop="customer_name" label="顾客" width="100" />
        <el-table-column prop="employee_name" label="操作员工" width="100" />
        <el-table-column prop="ordertime" label="下单时间" width="170" />
        <el-table-column prop="paytime" label="支付时间" width="170" />
        <el-table-column prop="paymethod" label="支付方式" width="100" />
        <el-table-column prop="totalmoney" label="实收金额(元)" align="right">
          <template #default="{ row }"><span style="color:#f5222d;font-weight:600">{{ row.totalmoney?.toFixed(2) }}</span></template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <span class="page-info">共 {{ total }} 条记录</span>
        <el-pagination v-model:current-page="query.page" v-model:page-size="query.pageSize" :total="total" layout="prev, pager, next" @current-change="fetchData" @size-change="fetchData" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ownerApi } from '@/api'

const query = reactive({ ono: '', ename: '', startDate: '', endDate: '', page: 1, pageSize: 10 })
const dateRange = ref(null)
const tableData = ref([])
const total = ref(0)
const summary = ref({ count: 0, totalAmount: 0 })

async function fetchData() {
  if (dateRange.value) {
    query.startDate = dateRange.value[0]
    query.endDate = dateRange.value[1]
  } else {
    query.startDate = ''
    query.endDate = ''
  }
  const res = await ownerApi.getSalesRecords(query)
  tableData.value = res.data.list
  total.value = res.data.total
  summary.value = res.data.summary || { count: 0, totalAmount: 0 }
}

function handleSearch() { query.page = 1; fetchData() }
function handleReset() {
  dateRange.value = null
  Object.assign(query, { ono: '', ename: '', startDate: '', endDate: '', page: 1 })
  fetchData()
}

onMounted(fetchData)
</script>

<style scoped>
.summary-bar {
  background: #fff;
  padding: 14px 20px;
  border-radius: 8px;
  margin-bottom: 16px;
  display: flex;
  gap: 40px;
  font-size: 14px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
}
.summary-bar .money { color: #f5222d; font-size: 18px; }
.page-info { font-size: 13px; color: #999; }
</style>
