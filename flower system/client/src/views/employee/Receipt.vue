<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true">
        <el-form-item label="订单编号"><el-input v-model="ono" placeholder="输入订单编号" style="width:200px" /></el-form-item>
        <el-form-item><el-button type="primary" @click="loadReceipt">查询并预览</el-button></el-form-item>
      </el-form>
    </div>
    <div v-if="receipt" class="page-card receipt-preview">
      <div class="receipt-header"><h2>🌸 花店零售管理系统</h2><p>销售小票</p><p>感谢您的光临！</p></div>
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="订单编号">{{ receipt.ono }}</el-descriptions-item>
        <el-descriptions-item label="收银员">{{ receipt.employee_name }}</el-descriptions-item>
        <el-descriptions-item label="收银时间">{{ receipt.paytime || receipt.ordertime }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ receipt.paymethod }}</el-descriptions-item>
        <el-descriptions-item label="顾客">{{ receipt.customer_name || '散客' }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="receipt.items" border size="small" style="margin-top:16px">
        <el-table-column prop="gname" label="商品名称" />
        <el-table-column prop="gprice" label="单价" width="80" />
        <el-table-column prop="quantity" label="数量" width="60" />
        <el-table-column label="小计" width="80">
          <template #default="{ row }">{{ row.subtotal?.toFixed(2) }}</template>
        </el-table-column>
      </el-table>
      <div class="receipt-footer">
        <p>共 {{ receipt.items?.length }} 件商品</p>
        <p class="total">合计：¥ {{ receipt.totalmoney?.toFixed(2) }}</p>
      </div>
      <div style="margin-top:20px;text-align:center">
        <el-button type="primary" @click="window.print()">打印小票</el-button>
      </div>
    </div>
    <el-empty v-else description="请输入订单编号查询小票" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { employeeApi } from '@/api'
import { ElMessage } from 'element-plus'

const ono = ref('')
const receipt = ref(null)
const window = globalThis

async function loadReceipt() {
  if (!ono.value) return ElMessage.warning('请输入订单编号')
  try {
    const res = await employeeApi.getOrderDetail(ono.value)
    if (res.data.status !== '已完成') return ElMessage.warning('仅已完成订单可打印小票')
    receipt.value = res.data
  } catch { receipt.value = null }
}
</script>

<style scoped>
.receipt-preview { max-width:480px; margin:0 auto; }
.receipt-header { text-align:center; margin-bottom:20px; }
.receipt-footer { margin-top:16px; text-align:right; }
.receipt-footer .total { color:#f5222d; font-size:20px; font-weight:700; }
</style>
