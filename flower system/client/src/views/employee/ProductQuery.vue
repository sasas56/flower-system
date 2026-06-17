<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="商品名称"><el-input v-model="query.gname" clearable style="width:160px" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.gtype" clearable style="width:120px">
            <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item><el-button type="primary" @click="fetchData">查询</el-button></el-form-item>
      </el-form>
    </div>
    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="gno" label="编号" width="150" />
        <el-table-column prop="gname" label="商品名称" min-width="140" />
        <el-table-column prop="gtype" label="分类" width="90" />
        <el-table-column prop="gstock" label="库存" width="80" align="center" />
        <el-table-column prop="gprice" label="单价(元)" width="100" align="right">
          <template #default="{ row }">{{ row.gprice?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="gstatus" label="状态" width="90">
          <template #default="{ row }"><span :class="row.gstatus==='已上架'?'status-tag-listed':'status-tag-unlisted'">{{ row.gstatus }}</span></template>
        </el-table-column>
        <el-table-column prop="gintro" label="简介" min-width="160" show-overflow-tooltip />
      </el-table>
      <el-pagination layout="prev, pager, next" :total="total" v-model:current-page="query.page" :page-size="10" @current-change="fetchData" style="margin-top:16px" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { employeeApi } from '@/api'

const query = reactive({ gname: '', gtype: '', page: 1, pageSize: 10 })
const tableData = ref([])
const total = ref(0)
const categories = ref([])

async function fetchData() {
  const res = await employeeApi.getGoods(query)
  tableData.value = res.data.list
  total.value = res.data.total
}

onMounted(async () => {
  const res = await employeeApi.getCategories()
  categories.value = res.data
  fetchData()
})
</script>
