<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="商品名称">
          <el-input v-model="query.gname" placeholder="请输入商品名称" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select v-model="query.gtype" placeholder="请选择商品分类" clearable style="width: 160px">
            <el-option v-for="c in categories" :key="c.cid" :label="c.cname" :value="c.cname" />
          </el-select>
        </el-form-item>
        <el-form-item label="价格区间(元)">
          <el-input v-model="query.minPrice" placeholder="最低" style="width: 90px" />
          <span style="margin: 0 6px">-</span>
          <el-input v-model="query.maxPrice" placeholder="最高" style="width: 90px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="primary" @click="openDialog()">
            <el-icon><Plus /></el-icon> 新增商品
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-card">
      <el-table :data="tableData" stripe border style="width: 100%">
        <el-table-column prop="gno" label="商品编号" width="150" />
        <el-table-column prop="gname" label="商品名称" min-width="160">
          <template #default="{ row }">
            <div class="product-name">
              <ProductImage :product="row" size="sm" />
              <span>{{ row.gname }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="gtype" label="分类" width="100" />
        <el-table-column prop="gstock" label="库存数量" width="100" align="center" />
        <el-table-column prop="gprice" label="销售单价(元)" width="120" align="right">
          <template #default="{ row }">{{ row.gprice?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="gstatus" label="上架状态" width="100" align="center">
          <template #default="{ row }">
            <span :class="row.gstatus === '已上架' ? 'status-tag-listed' : 'status-tag-unlisted'">{{ row.gstatus }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">修改</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
            <el-button link type="primary" @click="handleToggleStatus(row)">
              {{ row.gstatus === '已上架' ? '下架' : '上架' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <span class="page-info">共 {{ total }} 条记录 | 共 {{ totalPages }} 页</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="prev, pager, next, jumper"
          @current-change="fetchData"
          @size-change="fetchData"
        />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '修改商品' : '新增商品'" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="商品名称" prop="gname">
          <el-input v-model="form.gname" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品分类" prop="gtype">
          <el-select v-model="form.gtype" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="c in categories" :key="c.cid" :label="c.cname" :value="c.cname" />
          </el-select>
        </el-form-item>
        <el-form-item label="库存数量" prop="gstock">
          <el-input-number v-model="form.gstock" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="销售单价" prop="gprice">
          <el-input-number v-model="form.gprice" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="上架状态" prop="gstatus">
          <el-radio-group v-model="form.gstatus">
            <el-radio value="已上架">已上架</el-radio>
            <el-radio value="已下架">已下架</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="商品简介">
          <el-input v-model="form.gintro" type="textarea" :rows="3" placeholder="请输入商品简介" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ownerApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import ProductImage from '@/components/ProductImage.vue'
import { getGoodsImageUrl } from '@/utils/goodsImage'

const query = reactive({ gname: '', gtype: '', minPrice: '', maxPrice: '', page: 1, pageSize: 10 })
const tableData = ref([])
const total = ref(0)
const categories = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const editGno = ref('')

const form = reactive({ gname: '', gtype: '', gstock: 0, gprice: 0, gstatus: '已上架', gintro: '' })
const rules = {
  gname: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  gtype: [{ required: true, message: '请选择分类', trigger: 'change' }],
  gprice: [{ required: true, message: '请输入单价', trigger: 'blur' }]
}

const totalPages = computed(() => Math.ceil(total.value / query.pageSize) || 1)

async function fetchData() {
  const res = await ownerApi.getGoods(query)
  tableData.value = res.data.list
  total.value = res.data.total
}

async function fetchCategories() {
  const res = await ownerApi.getCategories()
  categories.value = res.data
}

function handleSearch() { query.page = 1; fetchData() }
function handleReset() {
  Object.assign(query, { gname: '', gtype: '', minPrice: '', maxPrice: '', page: 1 })
  fetchData()
}

function openDialog(row) {
  isEdit.value = !!row
  editGno.value = row?.gno || ''
  Object.assign(form, row ? { ...row } : { gname: '', gtype: '', gstock: 0, gprice: 0, gstatus: '已上架', gintro: '' })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value.validate()
  if (isEdit.value) {
    await ownerApi.updateGoods(editGno.value, form)
    ElMessage.success('修改成功')
  } else {
    const payload = { ...form, gimage: getGoodsImageUrl({ gname: form.gname }) }
    await ownerApi.addGoods(payload)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchData()
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除商品「${row.gname}」吗？`, '提示', { type: 'warning' })
  await ownerApi.deleteGoods(row.gno)
  ElMessage.success('删除成功')
  fetchData()
}

async function handleToggleStatus(row) {
  const newStatus = row.gstatus === '已上架' ? '已下架' : '已上架'
  await ownerApi.toggleGoodsStatus(row.gno, newStatus)
  ElMessage.success(newStatus === '已上架' ? '已上架' : '已下架')
  fetchData()
}

onMounted(() => { fetchCategories(); fetchData() })
</script>

<style scoped>
.product-name {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-thumb {
  width: 36px;
  height: 36px;
}

.page-info {
  font-size: 13px;
  color: #999;
}
</style>
