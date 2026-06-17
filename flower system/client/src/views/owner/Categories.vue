<template>
  <div>
    <div class="search-bar">
      <el-button type="primary" @click="openDialog()">
        <el-icon><Plus /></el-icon> 新增分类
      </el-button>
    </div>

    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="cid" label="分类编号" width="120" />
        <el-table-column prop="cname" label="分类名称" min-width="160" />
        <el-table-column prop="sort_order" label="排序" width="100" align="center" />
        <el-table-column prop="created_at" label="创建时间" width="180" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">修改</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '修改分类' : '新增分类'" width="440px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="分类名称" prop="cname">
          <el-input v-model="form.cname" placeholder="如：玫瑰、百合" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort_order" :min="0" style="width: 100%" />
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
import { ref, reactive, onMounted } from 'vue'
import { ownerApi } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const tableData = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const editCid = ref('')

const form = reactive({ cname: '', sort_order: 0 })
const rules = { cname: [{ required: true, message: '请输入分类名称', trigger: 'blur' }] }

async function fetchData() {
  const res = await ownerApi.getCategories()
  tableData.value = res.data
}

function openDialog(row) {
  isEdit.value = !!row
  editCid.value = row?.cid || ''
  Object.assign(form, row ? { cname: row.cname, sort_order: row.sort_order } : { cname: '', sort_order: 0 })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value.validate()
  if (isEdit.value) {
    await ownerApi.updateCategory(editCid.value, form)
    ElMessage.success('修改成功')
  } else {
    await ownerApi.addCategory(form)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchData()
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除分类「${row.cname}」吗？`, '提示', { type: 'warning' })
  await ownerApi.deleteCategory(row.cid)
  ElMessage.success('删除成功')
  fetchData()
}

onMounted(fetchData)
</script>
