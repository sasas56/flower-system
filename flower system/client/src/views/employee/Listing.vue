<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="商品名称"><el-input v-model="query.gname" clearable style="width:160px" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.gstatus" clearable style="width:120px">
            <el-option label="已上架" value="已上架" /><el-option label="已下架" value="已下架" />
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
        <el-table-column prop="gstatus" label="上架状态" width="100">
          <template #default="{ row }"><span :class="row.gstatus==='已上架'?'status-tag-listed':'status-tag-unlisted'">{{ row.gstatus }}</span></template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="toggle(row)">{{ row.gstatus==='已上架'?'下架':'上架' }}</el-button>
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

const query = reactive({ gname: '', gstatus: '', page: 1, pageSize: 20 })
const tableData = ref([])

async function fetchData() {
  const res = await employeeApi.getGoods(query)
  tableData.value = res.data.list
}

async function toggle(row) {
  const newStatus = row.gstatus === '已上架' ? '已下架' : '已上架'
  await employeeApi.toggleStatus(row.gno, newStatus)
  ElMessage.success(newStatus === '已上架' ? '已上架' : '已下架')
  fetchData()
}

onMounted(fetchData)
</script>
