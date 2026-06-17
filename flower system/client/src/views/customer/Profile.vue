<template>
  <div class="page-card" style="max-width:560px">
    <h3 class="card-title">个人信息修改</h3>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" style="margin-top:20px">
      <el-form-item label="用户名"><el-input v-model="form.cusername" disabled /></el-form-item>
      <el-form-item label="姓名" prop="cname"><el-input v-model="form.cname" /></el-form-item>
      <el-form-item label="联系电话" prop="cphone"><el-input v-model="form.cphone" /></el-form-item>
      <el-form-item label="收货地址" prop="caddress"><el-input v-model="form.caddress" type="textarea" :rows="2" /></el-form-item>
      <el-form-item><el-button type="primary" @click="handleSubmit">保存修改</el-button></el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { customerApi } from '@/api'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const formRef = ref()
const form = reactive({ cusername: '', cname: '', cphone: '', caddress: '' })
const rules = {
  cname: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  cphone: [{ required: true, message: '请输入电话', trigger: 'blur' }],
  caddress: [{ required: true, message: '请输入地址', trigger: 'blur' }]
}

async function handleSubmit() {
  await formRef.value.validate()
  await customerApi.updateProfile(userStore.userInfo.id, form)
  userStore.setUser({ ...userStore.userInfo, name: form.cname }, userStore.token)
  ElMessage.success('信息已更新')
}

onMounted(async () => {
  const res = await customerApi.getProfile(userStore.userInfo.id)
  Object.assign(form, res.data)
})
</script>

<style scoped>
.card-title { font-size:16px; color:#2c2c54; }
.page-card { background:#fff; border-radius:8px; padding:24px; }
</style>
