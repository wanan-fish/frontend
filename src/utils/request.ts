import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/modules/user'

type ApiResponse<T> = {
  code: string
  message: string
  data: T
}

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  withCredentials: true
})

let isRedirectingToLogin = false

const redirectToLogin = (message = '登录已过期，请重新登录') => {
  const userStore = useUserStore()
  userStore.clearToken()

  if (isRedirectingToLogin) {
    return
  }

  isRedirectingToLogin = true
  ElMessage.error(message)

  const currentPath = window.location.pathname + window.location.search
  const loginUrl = currentPath === '/login' ? '/login' : `/login?redirect=${encodeURIComponent(currentPath)}`
  window.location.href = loginUrl
}

request.interceptors.request.use((config) => {
  const userStore = useUserStore()
  if (userStore.token) {
    config.headers.Authorization = `Bearer ${userStore.token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResponse<unknown>

    if (res?.code === '0401') {
      redirectToLogin(res.message)
      return Promise.reject(new Error(res.message || 'Unauthorized'))
    }

    if (res?.code && res.code !== '0000') {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || 'Request failed'))
    }

    return response
  },
  (error) => {
    if (error?.response?.status === 401) {
      redirectToLogin(error?.response?.data?.message)
      return Promise.reject(error)
    }

    ElMessage.error(error?.message || '网络异常，请稍后重试')
    return Promise.reject(error)
  }
)

export default request
export type { ApiResponse }
