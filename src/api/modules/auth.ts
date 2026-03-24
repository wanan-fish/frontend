import request from '@/utils/request'

type LoginPayload = {
  username: string
  password: string
}

type RegisterPayload = {
  username: string
  password: string
  email: string
}

export const loginApi = (payload: LoginPayload) => {
  return request.post('/auth/login', payload)
}

export const registerApi = (payload: RegisterPayload) => {
  return request.post('/auth/register', payload)
}
