<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true">
        <el-form-item label="统计维度">
          <el-radio-group v-model="period" @change="fetchData">
            <el-radio-button value="day">按日统计</el-radio-button>
            <el-radio-button value="month">按月统计</el-radio-button>
            <el-radio-button value="all">全部</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="period === 'all'" label="自定义时间">
          <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始" end-placeholder="结束" value-format="YYYY-MM-DD" @change="fetchData" />
        </el-form-item>
      </el-form>
    </div>

    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="8">
        <div class="stat-box">
          <div class="stat-label">总销量</div>
          <div class="stat-num">{{ totalNum }} 件</div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="stat-box">
          <div class="stat-label">总销售额</div>
          <div class="stat-num money">¥ {{ totalSales.toFixed(2) }}</div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="stat-box">
          <div class="stat-label">在售商品数</div>
          <div class="stat-num">{{ tableData.length }} 个</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="14">
        <div class="page-card">
          <h3 class="card-title">商品销量排行</h3>
          <el-table :data="tableData" stripe border max-height="420">
            <el-table-column type="index" label="排名" width="60" align="center" />
            <el-table-column prop="gname" label="商品名称" min-width="140" />
            <el-table-column prop="gtype" label="分类" width="80" />
            <el-table-column prop="total_sales_num" label="销量" width="80" align="center" />
            <el-table-column prop="total_sales_money" label="销售额(元)" align="right">
              <template #default="{ row }">{{ row.total_sales_money?.toFixed(2) }}</template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
      <el-col :span="10">
        <div class="page-card">
          <h3 class="card-title">销量 TOP5</h3>
          <div ref="chartRef" style="height: 380px"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ownerApi } from '@/api'
import * as echarts from 'echarts'

const period = ref('month')
const dateRange = ref(null)
const tableData = ref([])
const totalSales = ref(0)
const totalNum = ref(0)
const chartRef = ref()
let chart = null

async function fetchData() {
  const params = { period: period.value }
  if (period.value === 'all' && dateRange.value) {
    params.startDate = dateRange.value[0]
    params.endDate = dateRange.value[1]
  }
  const res = await ownerApi.getSalesStats(params)
  tableData.value = res.data.list
  totalSales.value = res.data.totalSales
  totalNum.value = res.data.totalNum
  await nextTick()
  renderChart()
}

function renderChart() {
  if (!chartRef.value) return
  if (!chart) chart = echarts.init(chartRef.value)
  const top5 = tableData.value.slice(0, 5)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: top5.map(i => i.gname), axisLabel: { rotate: 20, fontSize: 11 } },
    yAxis: { type: 'value', name: '销量' },
    series: [{
      type: 'bar',
      data: top5.map(i => i.total_sales_num),
      itemStyle: { color: '#6c5ce7', borderRadius: [4, 4, 0, 0] }
    }]
  })
}

onMounted(fetchData)
</script>

<style scoped>
.stat-box {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  text-align: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
}
.stat-label { font-size: 13px; color: #999; margin-bottom: 8px; }
.stat-num { font-size: 28px; font-weight: 600; color: #2c2c54; }
.stat-num.money { color: #f5222d; }
.card-title { font-size: 16px; color: #2c2c54; margin-bottom: 16px; }
</style>
