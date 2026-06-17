<template>
  <div class="page-card" style="max-width:560px">
    <h3 class="card-title">个人工作信息</h3>
    <el-descriptions :column="1" border>
      <el-descriptions-item label="员工工号">{{ profile.eno }}</el-descriptions-item>
      <el-descriptions-item label="登录用户名">{{ profile.eusername }}</el-descriptions-item>
      <el-descriptions-item label="姓名">{{ profile.ename }}</el-descriptions-item>
      <el-descriptions-item label="岗位">{{ profile.epost }}</el-descriptions-item>
      <el-descriptions-item label="电话">{{ profile.ephone }}</el-descriptions-item>
      <el-descriptions-item label="账号状态"><el-tag :type="profile.status==='启用'?'success':'danger'" size="small">{{ profile.status }}</el-tag></el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { employeeApi } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const profile = ref({})

onMounted(async () => {
  const res = await employeeApi.getProfile(userStore.userInfo.id)
  profile.value = res.data
})
</script>

<style scoped>
.card-title { font-size:16px; color:#2c2c54; margin-bottom:16px; }
</style>
