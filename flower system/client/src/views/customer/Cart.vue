<template>
  <div>
    <div class="page-card">
      <h3>购物车 ({{ cartStore.items.length }})</h3>
      <el-table :data="cartStore.items" border stripe>
        <el-table-column label="商品" min-width="180">
          <template #default="{ row }">
            <div class="cart-product">
              <ProductImage :product="row" size="sm" />
              <span>{{ row.gname }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="单价" width="100" align="right">
          <template #default="{ row }">¥{{ row.gprice?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="数量" width="140">
          <template #default="{ row }">
            <el-input-number v-model="row.quantity" :min="1" :max="row.gstock" size="small" @change="v => cartStore.updateQty(row.gno, v)" />
          </template>
        </el-table-column>
        <el-table-column label="小计" width="100" align="right">
          <template #default="{ row }">¥{{ (row.gprice * row.quantity).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column width="80">
          <template #default="{ row }"><el-button link type="danger" @click="cartStore.remove(row.gno)">删除</el-button></template>
        </el-table-column>
      </el-table>
      <div class="checkout-box">
        <div class="total">合计：<span>¥ {{ cartStore.totalAmount.toFixed(2) }}</span></div>
        <el-form :model="form" label-width="80px" style="max-width:480px;margin-top:16px">
          <el-form-item label="收货人"><el-input v-model="form.cname" /></el-form-item>
          <el-form-item label="联系电话"><el-input v-model="form.cphone" /></el-form-item>
          <el-form-item label="收货地址"><el-input v-model="form.caddress" type="textarea" :rows="2" /></el-form-item>
        </el-form>
        <el-button type="primary" size="large" :disabled="!cartStore.items.length" :loading="loading" @click="submitOrder" style="margin-top:16px;width:200px">提交订单</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { customerApi } from '@/api'
import { useUserStore } from '@/store/user'
import { useCartStore } from '@/store/cart'
import { ElMessage } from 'element-plus'
import ProductImage from '@/components/ProductImage.vue'

const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()
const loading = ref(false)
const form = reactive({ cname: '', cphone: '', caddress: '' })

onMounted(async () => {
  const res = await customerApi.getProfile(userStore.userInfo.id)
  Object.assign(form, { cname: res.data.cname, cphone: res.data.cphone, caddress: res.data.caddress })
})

async function submitOrder() {
  loading.value = true
  try {
    const res = await customerApi.createOrder({
      cno: userStore.userInfo.id,
      caddress: form.caddress,
      cphone: form.cphone,
      items: cartStore.items.map(i => ({ gno: i.gno, quantity: i.quantity }))
    })
    cartStore.clear()
    ElMessage.success('订单创建成功，请前往支付')
    router.push(`/customer/orders/pending?ono=${res.data.ono}`)
  } finally { loading.value = false }
}
</script>

<style scoped>
.page-card { background:#fff; border-radius:8px; padding:24px; }
.checkout-box { margin-top:24px; padding-top:20px; border-top:1px solid #eee; }
.total span { color:#f5222d; font-size:24px; font-weight:700; }
.cart-product { display:flex; align-items:center; gap:10px; }
</style>
