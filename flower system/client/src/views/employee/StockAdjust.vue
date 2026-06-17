<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="商品名称"><el-input v-model="query.gname" clearable style="width:160px" /></el-form-item>
        <el-form-item><el-button type="primary" @click="fetchData">查询</el-button></el-form-item>
      </el-form>
    </div>
    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="gno" label="编号" width="150" />
        <el-table-column prop="gname" label="商品名称" min-width="140" />
        <el-table-column prop="gtype" label="分类" width="90" />
        <el-table-column prop="gstock" label="当前库存" width="100" align="center">
          <template #default="{ row }"><span :class="{ 'low': row.gstock < 10 }">{{ row.gstock }}</span></template>
        </el-table-column>
        <el-table-column label="调整库存" width="200">
          <template #default="{ row }">
            <el-input-number v-model="row._newStock" :min="0" size="small" style="width:120px" />
          </template>
        </el-table-column>
        <el-table-column label="变动原因" width="160">
          <template #default="{ row }">
            <el-input v-model="row._reason" size="small" placeholder="如：盘点调整" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="saveStock(row)">保存</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { employeeApi } from '@/api'
import { ElMessage } from 'element-plus'

const query = reactive({ gname: '', page: 1, pageSize: 20 })
const tableData = ref([])

async function fetchData() {
  const res = await employeeApi.getGoods(query)
  tableData.value = res.data.list.map(g => ({ ...g, _newStock: g.gstock, _reason: '' }))
}

async function saveStock(row) {
  await employeeApi.adjustStock(row.gno, { gstock: row._newStock, reason: row._reason })
  ElMessage.success('库存已更新')
  fetchData()
}

onMounted(fetchData)
</script>

<style scoped>
.low { color:#f5222d; font-weight:600; }
</style>
