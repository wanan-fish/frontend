import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import { pinia } from './stores'
import { setupElementTheme } from './theme/element'
import { usePermissionStore } from './stores/modules/permission'
import './styles/index.scss'

setupElementTheme()

const bootstrap = async () => {
	const app = createApp(App)
	app.use(pinia)

	const permissionStore = usePermissionStore()
	await permissionStore.initPermissionState()

	app.use(router).use(ElementPlus).mount('#app')
}

bootstrap()
