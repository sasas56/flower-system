<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true">
        <el-form-item label="统计周期">
          <el-radio-group v-model="period" @change="fetchData">
            <el-radio-button value="day">今日</el-radio-button>
            <el-radio-button value="week">近7天</el-radio-button>
            <el-radio-button value="month">本月</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </div>

    <div class="total-revenue">
      营收总额：<span>¥ {{ totalRevenue.toFixed(2) }}</span>
    </div>

    <el-row :gutter="20">
      <el-col :span="12">
        <div class="page-card">
          <h3 class="card-title">按商品分类统计</h3>
          <div ref="pieRef" style="height: 360px"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="page-card">
          <h3 class="card-title">分类营收明细</h3>
          <el-table :data="byCategory" stripe border>
            <el-table-column prop="category" label="商品分类" />
            <el-table-column prop="sales_num" label="销量" width="80" align="center" />
            <el-table-column prop="sales_money" label="营收(元)" align="right">
              <template #default="{ row }">{{ row.sales_money?.toFixed(2) }}</template>
            </el-table-column>
            <el-table-column label="占比" width="80" align="center">
              <template #default="{ row }">{{ totalRevenue ? ((row.sales_money / totalRevenue) * 100).toFixed(1) : 0 }}%</template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>

    <div class="page-card" style="margin-top: 20px">
      <h3 class="card-title">营收趋势</h3>
      <div ref="lineRef" style="height: 300px"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ownerApi } from '@/api'
import * as echarts from 'echarts'

const period = ref('month')
const byCategory = ref([])
const trend = ref([])
const totalRevenue = ref(0)
const pieRef = ref()
const lineRef = ref()
let pieChart = null
let lineChart = null

async function fetchData() {
  const res = await ownerApi.getRevenueStats({ period: period.value })
  byCategory.value = res.data.byCategory
  trend.value = res.data.trend
  totalRevenue.value = res.data.totalRevenue
  await nextTick()
  renderCharts()
}

function renderCharts() {
  if (pieRef.value) {
    if (!pieChart) pieChart = echarts.init(pieRef.value)
    pieChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
      legend: { bottom: 0 },
      series: [{
        type: 'pie',
        radius: ['40%', '65%'],
        data: byCategory.value.map(i => ({ name: i.category, value: i.sales_money })),
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { formatter: '{b}\n{d}%' }
      }],
      color: ['#6c5ce7', '#a29bfe', '#fd79a8', '#fdcb6e', '#00b894', '#0984e3']
    })
  }

  if (lineRef.value) {
    if (!lineChart) lineChart = echarts.init(lineRef.value)
    lineChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trend.value.map(i => i.date) },
      yAxis: { type: 'value', name: '营收(元)' },
      series: [{
        type: 'line',
        data: trend.value.map(i => i.revenue),
        smooth: true,
        areaStyle: { color: 'rgba(108,92,231,0.15)' },
        lineStyle: { color: '#6c5ce7', width: 2 },
        itemStyle: { color: '#6c5ce7' }
      }]
    })
  }
}

onMounted(fetchData)
</script>

<style scoped>
.total-revenue {
  background: linear-gradient(135deg, #6c5ce7, #a29bfe);
  color: #fff;
  padding: 20px 32px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 16px;
}
.total-revenue span { font-size: 32px; font-weight: 700; margin-left: 12px; }
.card-title { font-size: 16px; color: #2c2c54; margin-bottom: 16px; }
</style>
