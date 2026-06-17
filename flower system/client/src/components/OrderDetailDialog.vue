<template>
  <el-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" title="订单详情" width="720px">
    <template v-if="order">
      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="订单编号">{{ order.ono }}</el-descriptions-item>
        <el-descriptions-item label="状态"><el-tag size="small">{{ order.status }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="顾客">{{ order.customer_name }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ order.cphone }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ order.caddress }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ order.ordertime }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ order.paymethod || '-' }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="order.items" border size="small" style="margin-top:12px">
        <el-table-column prop="gname" label="商品" />
        <el-table-column prop="gprice" label="单价" width="80" />
        <el-table-column prop="quantity" label="数量" width="60" />
        <el-table-column label="小计" width="80">
          <template #default="{ row }">{{ row.subtotal?.toFixed(2) }}</template>
        </el-table-column>
      </el-table>
      <div class="total">合计：¥ {{ order.totalmoney?.toFixed(2) }}</div>
      <div v-if="showTimeline" class="timeline">
        <el-steps :active="stepActive" direction="vertical" finish-status="success">
          <el-step title="下单" :description="order.ordertime" />
          <el-step title="支付" :description="order.paytime || '待支付'" />
          <el-step title="发货" :description="shipTime" />
          <el-step title="完成" :description="completeTime" />
        </el-steps>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  order: Object,
  showTimeline: { type: Boolean, default: false }
})
defineEmits(['update:modelValue'])

const stepActive = computed(() => {
  const s = props.order?.status
  if (s === '待付款') return 0
  if (s === '待发货') return 1
  if (s === '已发货') return 2
  if (s === '已完成') return 4
  return 1
})
const shipTime = computed(() => ['已发货','已完成'].includes(props.order?.status) ? '已发货' : '待发货')
const completeTime = computed(() => props.order?.status === '已完成' ? '已完成' : '待完成')
</script>

<style scoped>
.total { text-align:right; margin-top:12px; color:#f5222d; font-size:18px; font-weight:600; }
.timeline { margin-top:20px; padding:16px; background:#fafafa; border-radius:8px; }
</style>
