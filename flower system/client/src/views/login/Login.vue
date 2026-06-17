<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-left">
        <div class="brand">
          <span class="brand-icon">🌸</span>
          <h1>花店零售管理系统</h1>
          <p>线上线下一体化花店零售管理平台</p>
        </div>
        <div class="features">
          <div class="feature-item"><el-icon><Goods /></el-icon> 商品库存管理</div>
          <div class="feature-item"><el-icon><ShoppingCart /></el-icon> 订单收银处理</div>
          <div class="feature-item"><el-icon><DataAnalysis /></el-icon> 销售数据统计</div>
        </div>
      </div>
      <div class="login-right">
        <h2>用户登录</h2>
        <el-form ref="formRef" :model="form" :rules="rules" label-width="0" size="large">
          <el-form-item>
            <el-radio-group v-model="form.role" class="role-group">
              <el-radio-button value="owner">店主</el-radio-button>
              <el-radio-button value="employee">员工</el-radio-button>
              <el-radio-button value="customer">顾客</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item prop="username">
            <el-input v-model="form.username" :placeholder="usernamePlaceholder" prefix-icon="User" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input v-model="form.password" type="password" placeholder="请输入密码" prefix-icon="Lock" show-password @keyup.enter="handleLogin" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">登 录</el-button>
          </el-form-item>
        </el-form>
        <div class="login-tip">
          <p>演示账号：</p>
          <p>店主：庄店长 / 123456</p>
          <p>员工：lixiaohua / 123456</p>
          <p>顾客：xiaohua / 123456</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)

const form = ref({
  role: 'owner',
  username: '庄店长',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const usernamePlaceholder = computed(() => {
  if (form.value.role === 'owner') return '请输入店主姓名（庄店长）或编号'
  if (form.value.role === 'employee') return '请输入员工用户名或工号'
  return '请输入顾客用户名或编号'
})

const roleDefaultUser = { owner: '庄店长', employee: 'lixiaohua', customer: 'xiaohua' }

watch(() => form.value.role, (role) => {
  form.value.username = roleDefaultUser[role] || ''
})

async function handleLogin() {
  await formRef.value.validate()
  loading.value = true
  try {
    const res = await authApi.login(form.value)
    userStore.setUser({ ...res.data, role: form.value.role }, res.data.token)
    ElMessage.success('登录成功')
    const roleRoutes = { owner: '/owner/dashboard', employee: '/employee/dashboard', customer: '/customer/home' }
    router.push(roleRoutes[form.value.role])
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2c2c54 0%, #6c5ce7 100%);
}

.login-container {
  display: flex;
  width: 860px;
  min-height: 480px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-left {
  flex: 1;
  background: linear-gradient(160deg, #2c2c54, #40407a);
  padding: 48px 40px;
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand-icon {
  font-size: 48px;
}

.brand h1 {
  font-size: 24px;
  margin: 16px 0 8px;
}

.brand p {
  font-size: 14px;
  opacity: 0.8;
}

.features {
  margin-top: 40px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  font-size: 14px;
  opacity: 0.9;
}

.login-right {
  flex: 1;
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-right h2 {
  font-size: 22px;
  margin-bottom: 32px;
  color: #2c2c54;
}

.role-group {
  width: 100%;
  display: flex;
}

.role-group :deep(.el-radio-button) {
  flex: 1;
}

.role-group :deep(.el-radio-button__inner) {
  width: 100%;
}

.login-btn {
  width: 100%;
  background: #6c5ce7;
  border-color: #6c5ce7;
  height: 44px;
  font-size: 16px;
}

.login-btn:hover {
  background: #5a4bd1;
  border-color: #5a4bd1;
}

.login-tip {
  margin-top: 24px;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 8px;
  font-size: 12px;
  color: #999;
  line-height: 1.8;
}
</style>
