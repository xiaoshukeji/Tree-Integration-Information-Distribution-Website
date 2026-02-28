import axios from 'axios'

// 创建axios实例，统一配置
const api = axios.create({
  baseURL: import.meta.env.PROD ? '' : '', // 生产环境使用相对路径，开发环境通过vite代理
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // 支持session cookie
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API请求错误:', error)
    return Promise.reject(error)
  }
)

export default api
