import { createRouter, createWebHistory } from 'vue-router'
import { setupRouterGuards } from './guards'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/login/LoginView.vue')
    },
    {
      path: '/',
      component: () => import('@/layouts/BaseLayout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          meta: { title: '工作台', subtitle: '图书管理系统总体运行态势' },
          component: () => import('@/views/dashboard/DashboardView.vue')
        },
        {
          path: 'books/list',
          name: 'BookList',
          meta: { title: '图书列表', subtitle: '图书信息查询、维护与批量操作' },
          component: () => import('@/views/system/book/BookListView.vue')
        },
        {
          path: 'books/category',
          name: 'BookCategory',
          meta: { title: '分类管理', subtitle: '图书分类体系与层级维护' },
          component: () => import('@/views/books/CategoryView.vue')
        },
        {
          path: 'books/author',
          name: 'BookAuthor',
          meta: { title: '作者管理', subtitle: '作者档案与关联图书管理' },
          component: () => import('@/views/books/AuthorView.vue')
        },
        {
          path: 'books/publisher',
          name: 'BookPublisher',
          meta: { title: '出版社管理', subtitle: '出版社资料及联系信息管理' },
          component: () => import('@/views/books/PublisherView.vue')
        },
        {
          path: 'readers/list',
          name: 'ReaderList',
          meta: { title: '读者管理', subtitle: '读者账户、借阅额度与状态管理' },
          component: () => import('@/views/readers/ReaderListView.vue')
        },
        {
          path: 'borrow/records',
          name: 'BorrowRecords',
          meta: { title: '借阅记录', subtitle: '借书、还书、续借全流程记录' },
          component: () => import('@/views/borrow/BorrowRecordView.vue')
        },
        {
          path: 'borrow/overdue',
          name: 'BorrowOverdue',
          meta: { title: '逾期管理', subtitle: '逾期读者、罚金与催还策略管理' },
          component: () => import('@/views/borrow/OverdueView.vue')
        },
        {
          path: 'inventory/flow',
          name: 'InventoryFlow',
          meta: { title: '库存流水', subtitle: '入库、出库、盘点流水追踪' },
          component: () => import('@/views/inventory/InventoryFlowView.vue')
        },
        {
          path: 'admin/users',
          name: 'AdminUsers',
          meta: { title: '用户管理', subtitle: '后台账号维护与状态管理' },
          component: () => import('@/views/admin/UserManageView.vue')
        },
        {
          path: 'admin/roles',
          name: 'AdminRoles',
          meta: { title: '角色权限', subtitle: '角色与菜单按钮权限配置' },
          component: () => import('@/views/admin/RolePermissionView.vue')
        },
        {
          path: 'admin/pages',
          name: 'AdminPages',
          meta: { title: '页面管理', subtitle: '页面新增、修改、删除与启停配置' },
          component: () => import('@/views/admin/PageManageView.vue')
        },
        {
          path: 'admin/logs',
          name: 'AdminLogs',
          meta: { title: '操作日志', subtitle: '关键业务操作审计日志' },
          component: () => import('@/views/admin/OperationLogView.vue')
        },
        {
          path: 'admin/settings',
          name: 'AdminSettings',
          meta: { title: '系统设置', subtitle: '借阅规则与基础参数配置' },
          component: () => import('@/views/admin/SystemSettingsView.vue')
        },
        {
          path: 'custom/:code',
          name: 'CustomRuntime',
          meta: { title: '自定义页面', subtitle: '通过页面管理创建的业务页面' },
          component: () => import('@/views/custom/CustomRuntimeView.vue')
        }
      ]
    }
  ]
})

setupRouterGuards(router)

export default router
