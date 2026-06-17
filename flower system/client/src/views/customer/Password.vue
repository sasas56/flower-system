<template>
  <div class="page-card" style="max-width:480px">
    <h3 class="card-title">修改登录密码</h3>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" style="margin-top:20px">
      <el-form-item label="原密码" prop="oldPassword"><el-input v-model="form.oldPassword" type="password" show-password /></el-form-item>
      <el-form-item label="新密码" prop="newPassword"><el-input v-model="form.newPassword" type="password" show-password /></el-form-item>
      <el-form-item label="确认密码" prop="confirmPassword"><el-input v-model="form.confirmPassword" type="password" show-password /></el-form-item>
      <el-form-item><el-button type="primary" @click="handleSubmit">确认修改</el-button></el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { customerApi } from '@/api'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const formRef = ref()
const form = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })
const rules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }, { min: 6, message: '至少6位', trigger: 'blur' }],
  confirmPassword: [{ required: true, validator: (r, v, cb) => v !== form.newPassword ? cb(new Error('不一致')) : cb(), trigger: 'blur' }]
}

async function handleSubmit() {
  await formRef.value.validate()
  await customerApi.changePassword(userStore.userInfo.id, { oldPassword: form.oldPassword, newPassword: form.newPassword })
  ElMessage.success('密码修改成功，请重新登录')
  userStore.logout()
  location.href = '/login'
}
</script>

<style scoped>
.card-title { font-size:16px; color:#2c2c54; }
.page-card { background:#fff; border-radius:8px; padding:24px; }
</style>
