<template>
  <div>
    <div class="category-tabs">
      <span :class="{ active: !query.gtype }" @click="selectCategory('')">全部</span>
      <span v-for="c in categories" :key="c.cid" :class="{ active: query.gtype === c.cname }" @click="selectCategory(c.cname)">{{ c.cname }}</span>
    </div>
    <div class="search-bar">
      <el-input v-model="query.gname" placeholder="搜索商品名称" clearable style="width:200px" />
      <el-select v-model="query.sortBy" style="width:140px">
        <el-option label="默认排序" value="" /><el-option label="价格从低到高" value="price_asc" /><el-option label="价格从高到低" value="price_desc" />
      </el-select>
      <el-button type="primary" @click="fetchData">搜索</el-button>
    </div>
    <div class="product-grid">
      <div v-for="p in products" :key="p.gno" class="product-card" @click="openDetail(p)">
        <ProductImage :product="p" size="card" class="p-img-wrap" />
        <div class="p-name">{{ p.gname }}</div>
        <div class="p-type">{{ p.gtype }}</div>
        <div class="p-bottom">
          <span class="p-price">¥{{ p.gprice?.toFixed(2) }}</span>
          <el-button circle type="primary" size="small" @click.stop="addCart(p)"><el-icon><ShoppingCart /></el-icon></el-button>
        </div>
      </div>
    </div>
    <el-pagination layout="prev, pager, next" :total="total" v-model:current-page="query.page" :page-size="12" @current-change="fetchData" style="margin-top:20px;justify-content:center" />
    <ProductDetailDialog v-model="detailVisible" :product="currentProduct" @add-cart="addCart" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { customerApi } from '@/api'
import { useCartStore } from '@/store/cart'
import { ElMessage } from 'element-plus'
import ProductDetailDialog from '@/components/ProductDetailDialog.vue'
import ProductImage from '@/components/ProductImage.vue'

const cartStore = useCartStore()
const query = reactive({ gname: '', gtype: '', sortBy: '', page: 1, pageSize: 12 })
const products = ref([])
const total = ref(0)
const categories = ref([])
const detailVisible = ref(false)
const currentProduct = ref(null)

function selectCategory(c) { query.gtype = c; query.page = 1; fetchData() }
function openDetail(p) { currentProduct.value = p; detailVisible.value = true }
function addCart(p) { if (cartStore.add(p)) ElMessage.success('已加入购物车'); else ElMessage.warning('库存不足') }

async function fetchData() {
  const res = await customerApi.getGoods(query)
  products.value = res.data.list
  total.value = res.data.total
}

onMounted(async () => {
  const res = await customerApi.getCategories()
  categories.value = res.data
  fetchData()
})
</script>

<style scoped>
.category-tabs { display:flex; gap:12px; margin-bottom:16px; flex-wrap:wrap; }
.category-tabs span { padding:6px 16px; background:#fff; border-radius:20px; cursor:pointer; font-size:14px; color:#666; box-shadow:0 1px 3px rgba(0,0,0,0.06); }
.category-tabs span.active { background:#7a7fdc; color:#fff; }
.search-bar { display:flex; gap:10px; margin-bottom:20px; }
.product-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; }
.product-card { background:#fff; border-radius:10px; padding:12px; cursor:pointer; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
.product-card:hover { box-shadow:0 4px 12px rgba(0,0,0,0.1); }
.p-img-wrap { margin-bottom: 8px; }
.p-name { font-size:14px; margin:10px 0 4px; font-weight:500; }
.p-type { font-size:12px; color:#999; margin-bottom:8px; }
.p-bottom { display:flex; justify-content:space-between; align-items:center; }
.p-price { color:#7a7fdc; font-weight:600; }
</style>
