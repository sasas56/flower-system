<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="商品名称">
          <el-input v-model="query.gname" placeholder="请输入商品名称" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select v-model="query.gtype" placeholder="全部分类" clearable style="width: 140px">
            <el-option v-for="c in categories" :key="c.cid" :label="c.cname" :value="c.cname" />
          </el-select>
        </el-form-item>
        <el-form-item label="上架状态">
          <el-select v-model="query.gstatus" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="已上架" value="已上架" />
            <el-option label="已下架" value="已下架" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-select v-model="query.sortBy" style="width: 120px">
            <el-option label="库存升序" value="gstock" />
            <el-option label="价格升序" value="gprice" />
            <el-option label="名称排序" value="gname" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-alert v-if="lowStockCount > 0" :title="`库存预警：有 ${lowStockCount} 个商品库存低于 10 件`" type="warning" show-icon :closable="false" style="margin-bottom: 16px" />

    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="gno" label="商品编号" width="150" />
        <el-table-column prop="gname" label="商品名称" min-width="160" />
        <el-table-column prop="gtype" label="分类" width="100" />
        <el-table-column prop="gstock" label="库存数量" width="120" align="center">
          <template #default="{ row }">
            <span :class="{ 'low-stock': row.gstock < 10 && row.gstatus === '已上架' }">{{ row.gstock }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="gprice" label="销售单价(元)" width="120" align="right">
          <template #default="{ row }">{{ row.gprice?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="gstatus" label="上架状态" width="100" align="center">
          <template #default="{ row }">
            <span :class="row.gstatus === '已上架' ? 'status-tag-listed' : 'status-tag-unlisted'">{{ row.gstatus }}</span>
          </template>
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

const query = reactive({ gname: '', gtype: '', gstatus: '', sortBy: 'gstock', page: 1, pageSize: 10 })
const tableData = ref([])
const total = ref(0)
const lowStockCount = ref(0)
const categories = ref([])

async function fetchData() {
  const res = await ownerApi.getInventory(query)
  tableData.value = res.data.list
  total.value = res.data.total
  lowStockCount.value = res.data.lowStockCount
}

async function fetchCategories() {
  const res = await ownerApi.getCategories()
  categories.value = res.data
}

function handleSearch() { query.page = 1; fetchData() }
function handleReset() {
  Object.assign(query, { gname: '', gtype: '', gstatus: '', sortBy: 'gstock', page: 1 })
  fetchData()
}

onMounted(() => { fetchCategories(); fetchData() })
</script>

<style scoped>
.low-stock { color: #f5222d; font-weight: 600; }
.page-info { font-size: 13px; color: #999; }
</style>
