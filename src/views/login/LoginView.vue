<template>
  <section class="login-page">
    <div class="bubble bubble-a" />
    <div class="bubble bubble-b" />
    <div class="bubble bubble-c" />

    <div class="auth-wrap glass-panel">
      <aside class="brand-side">
        <h1>Library Spark</h1>
        <p>图书管理系统入口，支持账号登录与新用户注册，开箱即可接入模板化后台。</p>
        <div class="brand-visual">
          <LottieHero path="https://assets7.lottiefiles.com/packages/lf20_kkflmtur.json" />
        </div>
      </aside>

      <section class="form-side">
        <div class="form-card">
          <div class="auth-tabs" role="tablist" aria-label="认证模式">
            <button
              type="button"
              class="tab-btn"
              :class="{ active: mode === 'login' }"
              @click="mode = 'login'"
            >
              登录
            </button>
            <button
              type="button"
              class="tab-btn"
              :class="{ active: mode === 'register' }"
              @click="mode = 'register'"
            >
              注册
            </button>
          </div>

          <p class="tab-desc">{{ mode === 'login' ? '欢迎回来，请输入账号信息。' : '创建新账号后将自动进入系统。' }}</p>

          <el-form label-position="top" @submit.prevent>
            <el-form-item label="账号">
              <div class="input-group" :class="{ 'is-focused': focusedField === 'username' }">
                <el-input
                  v-model="form.username"
                  placeholder="请输入账号"
                  @focus="focusedField = 'username'"
                  @blur="focusedField = ''"
                />
              </div>
            </el-form-item>

            <el-form-item label="密码">
              <div class="input-group" :class="{ 'is-focused': focusedField === 'password' }">
                <el-input
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="请输入密码"
                  @focus="focusedField = 'password'"
                  @blur="focusedField = ''"
                >
                  <template #suffix>
                    <el-tooltip :content="showPassword ? '点击隐藏密码' : '点击显示密码'" placement="top">
                      <button
                        type="button"
                        class="password-toggle"
                        :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                        @click="showPassword = !showPassword"
                      >
                        <el-icon>
                          <component :is="showPassword ? Hide : View" />
                        </el-icon>
                      </button>
                    </el-tooltip>
                  </template>
                </el-input>
              </div>
            </el-form-item>

            <template v-if="mode === 'register'">
              <el-form-item label="确认密码">
                <div class="input-group" :class="{ 'is-focused': focusedField === 'confirmPassword' }">
                  <el-input
                    v-model="form.confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    placeholder="请再次输入密码"
                    @focus="focusedField = 'confirmPassword'"
                    @blur="focusedField = ''"
                  >
                    <template #suffix>
                      <el-tooltip :content="showConfirmPassword ? '点击隐藏密码' : '点击显示密码'" placement="top">
                        <button
                          type="button"
                          class="password-toggle"
                          :aria-label="showConfirmPassword ? '隐藏密码' : '显示密码'"
                          @click="showConfirmPassword = !showConfirmPassword"
                        >
                          <el-icon>
                            <component :is="showConfirmPassword ? Hide : View" />
                          </el-icon>
                        </button>
                      </el-tooltip>
                    </template>
                  </el-input>
                </div>
              </el-form-item>

              <el-form-item label="邮箱">
                <div class="input-group" :class="{ 'is-focused': focusedField === 'email' }">
                  <el-input
                    v-model="form.email"
                    placeholder="请输入邮箱"
                    @focus="focusedField = 'email'"
                    @blur="focusedField = ''"
                  />
                </div>
              </el-form-item>
            </template>

            <el-button type="primary" class="submit" :loading="isSubmitting" @click="handleSubmit">
              {{ mode === 'login' ? '登录系统' : '创建账号' }}
            </el-button>
          </el-form>

          <p class="feedback" :class="{ success: isSuccess }">{{ submitFeedback }}</p>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Hide, View } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { usePermissionStore } from '@/stores/modules/permission'
import LottieHero from '@/components/home/LottieHero.vue'
import { loginApi, registerApi } from '@/api/modules/auth'

const router = useRouter()
const userStore = useUserStore()
const permissionStore = usePermissionStore()
const mode = ref<'login' | 'register'>('login')
const focusedField = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isSubmitting = ref(false)
const isSuccess = ref(false)
const submitFeedback = ref('')

const form = reactive({
  username: 'admin',
  password: '123456',
  confirmPassword: '',
  email: ''
})

const validateRegister = () => {
  if (!form.confirmPassword || !form.email) {
    ElMessage.warning('请补全注册信息')
    return false
  }

  if (form.password !== form.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return false
  }

  return true
}

watch(mode, (currentMode) => {
  submitFeedback.value = ''
  isSuccess.value = false
  focusedField.value = ''
  if (currentMode === 'login') {
    form.confirmPassword = ''
    form.email = ''
  }
})

const handleSubmit = async () => {
  if (!form.username || !form.password) {
    ElMessage.warning('请输入账号和密码')
    submitFeedback.value = '请补全账号与密码。'
    isSuccess.value = false
    return
  }

  if (mode.value === 'register' && !validateRegister()) {
    submitFeedback.value = '注册信息校验未通过，请检查后重试。'
    isSuccess.value = false
    return
  }

  isSubmitting.value = true
  submitFeedback.value = '正在提交，请稍候...'

  try {
    if (mode.value === 'login') {
      const response = await loginApi({
        username: form.username,
        password: form.password
      })
      const token = response.data?.data?.token || 'session-token'
      userStore.setToken(token)
      await permissionStore.initPermissionState()
      submitFeedback.value = '登录成功，正在跳转首页...'
      ElMessage.success('登录成功')
    } else {
      const response = await registerApi({
        username: form.username,
        password: form.password,
        email: form.email
      })
      const token = response.data?.data?.token || 'session-token'
      userStore.setToken(token)
      await permissionStore.initPermissionState()
      submitFeedback.value = '注册成功，正在跳转首页...'
      ElMessage.success('注册成功，已自动登录')
    }

    isSuccess.value = true
    router.push('/dashboard')
  } catch {
    isSuccess.value = false
    submitFeedback.value = mode.value === 'login' ? '登录失败，请检查账号密码。' : '注册失败，请检查输入信息。'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 16px;
  overflow: hidden;
}

.auth-wrap {
  position: relative;
  z-index: 2;
  width: min(1120px, 100%);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
  padding: 18px;
  min-height: min(780px, calc(100vh - 32px));
}

.brand-side {
  padding: 26px;
  border-radius: 16px;
  background: linear-gradient(145deg, rgba(255, 122, 70, 0.16), rgba(0, 168, 157, 0.1));
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand-side h1 {
  margin: 0;
  font-size: clamp(28px, 4vw, 44px);
}

.brand-side p {
  margin: 12px 0 8px;
  line-height: 1.8;
  color: var(--text-sub);
}

.brand-visual {
  margin-top: 18px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.34);
  border: 1px solid rgba(255, 106, 61, 0.22);
  padding: 12px;
}

.form-side {
  padding: 8px;
  display: flex;
  align-items: stretch;
  justify-content: center;
}

.form-card {
  width: 100%;
  max-width: 480px;
  min-height: 100%;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 106, 61, 0.18);
  box-shadow: 0 16px 36px rgba(20, 32, 70, 0.12);
  padding: 28px 24px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: rgba(255, 255, 255, 0.74);
  border: 1px solid rgba(255, 106, 61, 0.24);
  border-radius: 12px;
  padding: 4px;
}

.tab-btn {
  border: none;
  border-radius: 9px;
  background: transparent;
  color: var(--text-sub);
  font-weight: 600;
  padding: 10px 8px;
  cursor: pointer;
  transition: all 0.24s ease;
}

.tab-btn:hover {
  color: var(--brand-strong);
  background: rgba(255, 255, 255, 0.75);
}

.tab-btn.active {
  background: linear-gradient(120deg, rgba(255, 106, 61, 0.95), rgba(255, 136, 84, 0.95));
  color: #fff;
  box-shadow: 0 6px 18px rgba(255, 106, 61, 0.35);
}

.tab-desc {
  margin: 14px 0 18px;
  color: var(--text-sub);
}

.form-card :deep(.el-form-item) {
  margin-bottom: 16px;
}

.form-card :deep(.el-form-item__label) {
  padding-bottom: 8px;
  font-weight: 600;
  color: #2d3343;
}

.input-group {
  width: 100%;
}

.input-group :deep(.el-input__wrapper) {
  min-height: 48px;
  width: 100%;
  border-radius: 10px;
  padding: 0 12px;
  transition: box-shadow 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
}

.input-group.is-focused :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 2px rgba(255, 106, 61, 0.24);
  transform: translateY(-1px);
}

.password-toggle {
  border: none;
  background: transparent;
  cursor: pointer;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  color: #7a8191;
  transition: background-color 0.2s ease, transform 0.2s ease, color 0.2s ease;
}

.password-toggle:hover {
  background: rgba(255, 106, 61, 0.16);
  color: var(--brand-strong);
  transform: scale(1.06);
}

.feedback {
  min-height: 22px;
  margin: 10px 0 0;
  font-size: 13px;
  color: #9c6a00;
}

.feedback.success {
  color: #0f7f76;
}

.submit {
  width: 100%;
  min-height: 46px;
  margin-top: 4px;
}

.bubble {
  position: absolute;
  border-radius: 999px;
  filter: blur(1px);
}

.bubble-a {
  width: 320px;
  height: 320px;
  left: -90px;
  top: -70px;
  background: rgba(255, 149, 80, 0.35);
}

.bubble-b {
  width: 260px;
  height: 260px;
  right: -70px;
  bottom: -90px;
  background: rgba(0, 168, 157, 0.24);
}

.bubble-c {
  width: 180px;
  height: 180px;
  right: 18%;
  top: 10%;
  background: rgba(255, 206, 116, 0.26);
}

@media (max-width: 900px) {
  .auth-wrap {
    grid-template-columns: 1fr;
    min-height: auto;
    padding: 12px;
  }

  .brand-side,
  .form-card {
    padding: 20px;
  }
}
</style>
