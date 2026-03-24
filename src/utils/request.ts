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
  timeout: 10000
})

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

    if (res?.code && res.code !== '0000') {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || 'Request failed'))
    }

    return response
  },
  (error) => {
    ElMessage.error(error?.message || '网络异常，请稍后重试')
    return Promise.reject(error)
  }
)

export default request
export type { ApiResponse }
