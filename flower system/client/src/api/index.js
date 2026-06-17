import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000
})

request.interceptors.response.use(
  res => {
    const data = res.data
    if (data.code && data.code !== 200) {
      ElMessage.error(data.message || '请求失败')
      return Promise.reject(data)
    }
    return data
  },
  err => {
    const msg = err.response?.data?.message || err.message || '网络错误'
    ElMessage.error(msg)
    return Promise.reject(err)
  }
)

export const authApi = {
  login: (data) => request.post('/auth/login', data)
}

export const ownerApi = {
  getDashboard: () => request.get('/owner/dashboard'),
  getGoods: (params) => request.get('/owner/goods', { params }),
  addGoods: (data) => request.post('/owner/goods', data),
  updateGoods: (gno, data) => request.put(`/owner/goods/${gno}`, data),
  deleteGoods: (gno) => request.delete(`/owner/goods/${gno}`),
  toggleGoodsStatus: (gno, gstatus) => request.patch(`/owner/goods/${gno}/status`, { gstatus }),
  getEmployees: (params) => request.get('/owner/employees', { params }),
  addEmployee: (data) => request.post('/owner/employees', data),
  updateEmployee: (eno, data) => request.put(`/owner/employees/${eno}`, data),
  deleteEmployee: (eno) => request.delete(`/owner/employees/${eno}`),
  resetEmployeePassword: (eno) => request.patch(`/owner/employees/${eno}/reset-password`),
  getCategories: () => request.get('/owner/categories'),
  addCategory: (data) => request.post('/owner/categories', data),
  updateCategory: (cid, data) => request.put(`/owner/categories/${cid}`, data),
  deleteCategory: (cid) => request.delete(`/owner/categories/${cid}`),
  getOrders: (params) => request.get('/owner/orders', { params }),
  getOrderDetail: (ono) => request.get(`/owner/orders/${ono}`),
  getSalesRecords: (params) => request.get('/owner/sales-records', { params }),
  getInventory: (params) => request.get('/owner/inventory', { params }),
  getSalesStats: (params) => request.get('/owner/stats/sales', { params }),
  getRevenueStats: (params) => request.get('/owner/stats/revenue', { params }),
  getProfile: (ono) => request.get(`/owner/profile/${ono}`),
  changePassword: (ono, data) => request.put(`/owner/profile/${ono}/password`, data)
}

export const employeeApi = {
  getDashboard: (eno) => request.get(`/employee/dashboard/${eno}`),
  getGoods: (params) => request.get('/employee/goods', { params }),
  getCategories: () => request.get('/employee/categories'),
  checkout: (data) => request.post('/employee/checkout', data),
  getOrders: (params) => request.get('/employee/orders', { params }),
  getOrderDetail: (ono) => request.get(`/employee/orders/${ono}`),
  updateOrderStatus: (ono, data) => request.patch(`/employee/orders/${ono}/status`, data),
  refundOrder: (ono, data) => request.post(`/employee/orders/${ono}/refund`, data),
  searchCustomers: (keyword) => request.get('/employee/customers/search', { params: { keyword } }),
  adjustStock: (gno, data) => request.patch(`/employee/goods/${gno}/stock`, data),
  toggleStatus: (gno, gstatus) => request.patch(`/employee/goods/${gno}/status`, { gstatus }),
  getProfile: (eno) => request.get(`/employee/profile/${eno}`),
  changePassword: (eno, data) => request.put(`/employee/profile/${eno}/password`, data)
}

export const customerApi = {
  getHome: () => request.get('/customer/home'),
  getCategories: () => request.get('/customer/categories'),
  getGoods: (params) => request.get('/customer/goods', { params }),
  getGoodsDetail: (gno) => request.get(`/customer/goods/${gno}`),
  createOrder: (data) => request.post('/customer/orders', data),
  payOrder: (ono, data) => request.post(`/customer/orders/${ono}/pay`, data),
  cancelOrder: (ono, data) => request.patch(`/customer/orders/${ono}/cancel`, data),
  applyRefund: (ono, data) => request.post(`/customer/orders/${ono}/refund-apply`, data),
  getOrders: (params) => request.get('/customer/orders', { params }),
  getOrderDetail: (ono, cno) => request.get(`/customer/orders/${ono}`, { params: { cno } }),
  getProfile: (cno) => request.get(`/customer/profile/${cno}`),
  updateProfile: (cno, data) => request.put(`/customer/profile/${cno}`, data),
  changePassword: (cno, data) => request.put(`/customer/profile/${cno}/password`, data)
}

export default request
