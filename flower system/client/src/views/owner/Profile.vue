<template>
  <div class="page-card" style="max-width: 600px">
    <h3 class="card-title">个人信息</h3>
    <el-descriptions :column="1" border>
      <el-descriptions-item label="店主编号">{{ profile.ono }}</el-descriptions-item>
      <el-descriptions-item label="姓名">{{ profile.oname }}</el-descriptions-item>
      <el-descriptions-item label="角色">店主（系统最高权限管理员）</el-descriptions-item>
    </el-descriptions>
    <div class="tip">店主核心身份信息仅可由系统管理员修改，如需变更请联系技术支持。</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ownerApi } from '@/api'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const profile = ref({ ono: '', oname: '' })

onMounted(async () => {
  const id = userStore.userInfo?.id || 'O001'
  const res = await ownerApi.getProfile(id)
  profile.value = res.data
})
</script>

<style scoped>
.card-title { font-size: 16px; color: #2c2c54; margin-bottom: 20px; }
.tip { margin-top: 16px; font-size: 13px; color: #999; }
</style>
