<template>
  <div>
    <div class="search-bar">
      <el-form :inline="true" :model="query">
        <el-form-item label="员工姓名">
          <el-input v-model="query.ename" placeholder="请输入员工姓名" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="员工工号">
          <el-input v-model="query.eno" placeholder="请输入工号" clearable style="width: 140px" />
        </el-form-item>
        <el-form-item label="岗位">
          <el-select v-model="query.epost" placeholder="请选择岗位" clearable style="width: 140px">
            <el-option label="收银员" value="收银员" />
            <el-option label="库管员" value="库管员" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="primary" @click="openDialog()">
            <el-icon><Plus /></el-icon> 新增员工
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-card">
      <el-table :data="tableData" stripe border>
        <el-table-column prop="eno" label="员工工号" width="120" />
        <el-table-column prop="eusername" label="登录用户名" width="140" />
        <el-table-column prop="ename" label="姓名" width="120" />
        <el-table-column prop="ephone" label="电话" width="140" />
        <el-table-column prop="epost" label="岗位" width="100" />
        <el-table-column prop="status" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === '启用' ? 'success' : 'danger'" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">修改</el-button>
            <el-button link type="warning" @click="handleResetPwd(row)">重置密码</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <span class="page-info">共 {{ total }} 条记录</span>
        <el-pagination v-model:current-page="query.page" v-model:page-size="query.pageSize" :total="total" layout="prev, pager, next" @current-change="fetchData" @size-change="fetchData" />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '修改员工' : '新增员工'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="登录用户名" prop="eusername">
          <el-input v-model="form.eusername" :disabled="isEdit" placeholder="请输入登录用户名" />
        </el-form-item>
        <el-form-item label="姓名" prop="ename">
          <el-input v-model="form.ename" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="form.ephone" placeholder="请输入电话" />
        </el-form-item>
        <el-form-item label="岗位" prop="epost">
          <el-select v-model="form.epost" style="width: 100%">
            <el-option label="收银员" value="收银员" />
            <el-option label="库管员" value="库管员" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="isEdit" label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="启用">启用</el-radio>
            <el-radio value="禁用">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="!isEdit" label="初始密码">
          <el-input v-model="form.mima" placeholder="默认 123456" />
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

const query = reactive({ ename: '', eno: '', epost: '', page: 1, pageSize: 10 })
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const editEno = ref('')

const form = reactive({ eusername: '', ename: '', ephone: '', epost: '收银员', status: '启用', mima: '123456' })
const rules = {
  eusername: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  ename: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  epost: [{ required: true, message: '请选择岗位', trigger: 'change' }]
}

async function fetchData() {
  const res = await ownerApi.getEmployees(query)
  tableData.value = res.data.list
  total.value = res.data.total
}

function handleSearch() { query.page = 1; fetchData() }
function handleReset() {
  Object.assign(query, { ename: '', eno: '', epost: '', page: 1 })
  fetchData()
}

function openDialog(row) {
  isEdit.value = !!row
  editEno.value = row?.eno || ''
  Object.assign(form, row ? { ...row } : { eusername: '', ename: '', ephone: '', epost: '收银员', status: '启用', mima: '123456' })
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value.validate()
  if (isEdit.value) {
    await ownerApi.updateEmployee(editEno.value, form)
    ElMessage.success('修改成功')
  } else {
    await ownerApi.addEmployee(form)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchData()
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除员工「${row.ename}」吗？`, '提示', { type: 'warning' })
  await ownerApi.deleteEmployee(row.eno)
  ElMessage.success('删除成功')
  fetchData()
}

async function handleResetPwd(row) {
  await ElMessageBox.confirm(`确定重置「${row.ename}」的密码为 123456 吗？`, '提示', { type: 'warning' })
  await ownerApi.resetEmployeePassword(row.eno)
  ElMessage.success('密码已重置')
}

onMounted(fetchData)
</script>

<style scoped>
.page-info { font-size: 13px; color: #999; }
</style>
