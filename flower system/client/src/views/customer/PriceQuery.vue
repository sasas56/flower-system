<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="商品名称"><el-input v-model="query.gname" clearable style="width:160px" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.gtype" clearable style="width:120px">
            <el-option v-for="c in categories" :key="c.cid" :label="c.cname" :value="c.cname" />
          </el-select>
        </el-form-item>
        <el-form-item label="价格区间">
          <el-input v-model="query.minPrice" placeholder="最低" style="width:80px" />
          <span style="margin:0 4px">-</span>
          <el-input v-model="query.maxPrice" placeholder="最高" style="width:80px" />
        </el-form-item>
        <el-form-item><el-button type="primary" @click="fetchData">查询</el-button></el-form-item>
      </el-form>
    </div>
    <el-table :data="products" stripe border>
      <el-table-column prop="gname" label="商品名称" min-width="140" />
      <el-table-column prop="gtype" label="分类" width="90" />
      <el-table-column label="售价(元)" width="110" align="right">
        <template #default="{ row }"><span style="color:#7a7fdc;font-weight:600">{{ row.gprice?.toFixed(2) }}</span></template>
      </el-table-column>
      <el-table-column label="库存状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="row.gstock > 0 ? 'success' : 'danger'" size="small">{{ row.gstock > 0 ? `有货(${row.gstock})` : '缺货' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="gintro" label="简介" min-width="180" show-overflow-tooltip />
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button link type="primary" :disabled="!row.gstock" @click="addCart(row)">加购</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { customerApi } from '@/api'
import { useCartStore } from '@/store/cart'
import { ElMessage } from 'element-plus'

const cartStore = useCartStore()
const query = reactive({ gname: '', gtype: '', minPrice: '', maxPrice: '', page: 1, pageSize: 20 })
const products = ref([])
const categories = ref([])

async function fetchData() {
  const res = await customerApi.getGoods(query)
  products.value = res.data.list
}

function addCart(row) {
  if (cartStore.add(row)) ElMessage.success('已加入购物车')
}

onMounted(async () => {
  const res = await customerApi.getCategories()
  categories.value = res.data
  fetchData()
})
</script>

<style scoped>
.search-bar { background:#fff; padding:16px; border-radius:8px; margin-bottom:16px; }
</style>
