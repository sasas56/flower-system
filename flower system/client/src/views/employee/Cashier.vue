<template>
  <div class="cashier-page">
    <el-row :gutter="16">
      <el-col :span="14">
        <div class="panel">
          <div class="panel-header">商品选择</div>
          <div class="panel-search">
            <el-input v-model="query.gname" placeholder="请输入商品名称" clearable prefix-icon="Search" style="width:200px" @keyup.enter="fetchGoods" />
            <el-select v-model="query.gtype" placeholder="全部分类" clearable style="width:140px" @change="fetchGoods">
              <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
            </el-select>
            <el-button type="primary" @click="fetchGoods">搜索</el-button>
          </div>
          <el-table :data="goodsList" border stripe max-height="420" size="small">
            <el-table-column label="商品信息" min-width="180">
              <template #default="{ row }">
                <div class="prod-cell"><ProductImage :product="row" size="sm" /><div><div>{{ row.gname }}</div><small>{{ row.gtype }}</small></div></div>
              </template>
            </el-table-column>
            <el-table-column label="单价(元)" width="90" align="right">
              <template #default="{ row }"><span class="price">{{ row.gprice?.toFixed(2) }}</span></template>
            </el-table-column>
            <el-table-column prop="gstock" label="库存" width="70" align="center" />
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ row }">
                <el-button type="primary" size="small" :disabled="row.gstock <= 0" @click="addToCart(row)">添加</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination small layout="prev, pager, next" :total="total" v-model:current-page="query.page" :page-size="10" @current-change="fetchGoods" style="margin-top:12px" />
        </div>
      </el-col>
      <el-col :span="10">
        <div class="panel">
          <div class="panel-header">
            <span>已选商品 ({{ cart.length }})</span>
            <el-button link type="danger" @click="clearCart" :disabled="!cart.length">清空购物车</el-button>
          </div>
          <el-table :data="cart" border size="small" max-height="280">
            <el-table-column label="商品" prop="gname" min-width="100" />
            <el-table-column label="单价" width="75" align="right">
              <template #default="{ row }">{{ row.gprice?.toFixed(2) }}</template>
            </el-table-column>
            <el-table-column label="数量" width="120" align="center">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="1" :max="row.gstock" size="small" @change="calcTotal" />
              </template>
            </el-table-column>
            <el-table-column label="小计" width="75" align="right">
              <template #default="{ row }">{{ (row.gprice * row.quantity).toFixed(2) }}</template>
            </el-table-column>
            <el-table-column width="50">
              <template #default="{ row }"><el-button link type="danger" @click="removeItem(row.gno)">删</el-button></template>
            </el-table-column>
          </el-table>
          <div class="checkout-area">
            <div class="total-line">订单总金额：<span>¥ {{ totalAmount.toFixed(2) }}</span></div>
            <el-form label-width="80px" style="margin-top:12px">
              <el-form-item label="顾客">
                <el-select v-model="cno" filterable remote :remote-method="searchCustomer" placeholder="散客/搜索顾客" style="width:100%">
                  <el-option label="散客" value="C0000" />
                  <el-option v-for="c in customers" :key="c.cno" :label="`${c.cname} (${c.cphone})`" :value="c.cno" />
                </el-select>
              </el-form-item>
              <el-form-item label="支付方式">
                <el-radio-group v-model="paymethod">
                  <el-radio value="现金支付">现金支付</el-radio>
                  <el-radio value="扫码支付">扫码支付</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-form>
            <el-button type="primary" class="checkout-btn" :loading="loading" :disabled="!cart.length" @click="handleCheckout">确认收银</el-button>
            <p class="tip">确认后将自动生成订单并扣减库存</p>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-dialog v-model="receiptVisible" title="销售小票预览" width="420px">
      <div v-if="receipt" class="receipt">
        <div class="receipt-header"><h3>🌸 花店零售管理系统</h3><p>销售小票</p></div>
        <div class="receipt-info">
          <p>订单编号：{{ receipt.ono }}</p>
          <p>收银员：{{ receipt.employee_name }}</p>
          <p>收银时间：{{ receipt.paytime }}</p>
          <p>支付方式：{{ receipt.paymethod }}</p>
        </div>
        <el-table :data="receipt.items" size="small" border>
          <el-table-column prop="gname" label="商品" />
          <el-table-column prop="gprice" label="单价" width="70" />
          <el-table-column prop="quantity" label="数量" width="50" />
          <el-table-column label="小计" width="70">
            <template #default="{ row }">{{ row.subtotal?.toFixed(2) }}</template>
          </el-table-column>
        </el-table>
        <div class="receipt-total">合计：¥ {{ receipt.totalmoney?.toFixed(2) }}</div>
      </div>
      <template #footer>
        <el-button @click="receiptVisible = false">关闭</el-button>
        <el-button type="primary" @click="printReceipt">打印小票</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { employeeApi } from '@/api'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'
import ProductImage from '@/components/ProductImage.vue'

const userStore = useUserStore()
const query = reactive({ gname: '', gtype: '', listedOnly: 'true', page: 1, pageSize: 10 })
const goodsList = ref([])
const total = ref(0)
const categories = ref([])
const cart = ref([])
const cno = ref('C0000')
const paymethod = ref('现金支付')
const customers = ref([])
const loading = ref(false)
const receiptVisible = ref(false)
const receipt = ref(null)

const totalAmount = computed(() => cart.value.reduce((s, i) => s + i.gprice * i.quantity, 0))

async function fetchGoods() {
  const res = await employeeApi.getGoods(query)
  goodsList.value = res.data.list
  total.value = res.data.total
}

async function fetchCategories() {
  const res = await employeeApi.getCategories()
  categories.value = res.data
}

function addToCart(row) {
  const existing = cart.value.find(i => i.gno === row.gno)
  if (existing) {
    if (existing.quantity >= row.gstock) return ElMessage.warning('库存不足')
    existing.quantity++
  } else {
    cart.value.push({ ...row, quantity: 1 })
  }
}

function removeItem(gno) { cart.value = cart.value.filter(i => i.gno !== gno) }
function clearCart() { cart.value = [] }
function calcTotal() {}

async function searchCustomer(kw) {
  if (!kw) return
  const res = await employeeApi.searchCustomers(kw)
  customers.value = res.data
}

async function handleCheckout() {
  loading.value = true
  try {
    const res = await employeeApi.checkout({
      eno: userStore.userInfo.id,
      cno: cno.value,
      paymethod: paymethod.value,
      items: cart.value.map(i => ({ gno: i.gno, quantity: i.quantity }))
    })
    receipt.value = res.data
    receiptVisible.value = true
    cart.value = []
    ElMessage.success('收银成功')
    fetchGoods()
  } finally { loading.value = false }
}

function printReceipt() { window.print(); ElMessage.success('已发送打印') }

onMounted(() => { fetchCategories(); fetchGoods() })
</script>

<style scoped>
.panel { background:#fff; border-radius:8px; padding:16px; box-shadow:0 1px 4px rgba(0,0,0,0.08); min-height:560px; }
.panel-header { font-size:16px; font-weight:600; margin-bottom:12px; display:flex; justify-content:space-between; color:#2c2c54; }
.panel-search { display:flex; gap:10px; margin-bottom:12px; }
.prod-cell { display:flex; gap:8px; align-items:center; }
.price { color:#f5222d; font-weight:600; }
.checkout-area { margin-top:16px; padding-top:16px; border-top:1px dashed #eee; }
.total-line { font-size:14px; text-align:right; }
.total-line span { color:#f5222d; font-size:26px; font-weight:700; }
.checkout-btn { width:100%; height:44px; margin-top:12px; background:#6c5ce7; border-color:#6c5ce7; font-size:16px; }
.tip { text-align:center; font-size:12px; color:#999; margin-top:8px; }
.receipt-header { text-align:center; margin-bottom:12px; }
.receipt-total { text-align:right; margin-top:12px; font-size:18px; color:#f5222d; font-weight:600; }
</style>
