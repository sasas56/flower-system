import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))
  const token = ref(localStorage.getItem('token') || '')

  function setUser(info, tk) {
    userInfo.value = info
    token.value = tk
    localStorage.setItem('userInfo', JSON.stringify(info))
    localStorage.setItem('token', tk)
  }

  function logout() {
    userInfo.value = null
    token.value = ''
    localStorage.removeItem('userInfo')
    localStorage.removeItem('token')
  }

  return { userInfo, token, setUser, logout }
})
