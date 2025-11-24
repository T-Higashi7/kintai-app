
import { createRouter, createWebHashHistory } from 'vue-router'
import Login from '@/page/LoginView.vue'
import Content from '@/page/MeisaiTotal.vue'
import AdminDashboard from '@/page/AdminDashboard.vue';
import PendingUsers from '@/page/PendingUsers.vue';
import {useLoginState} from '../store/index.js'

const routes = [
  {
    path: "/content",
    name: "Content",
    component: Content,

    meta: { requiresAuth: true }
  },
  {
    path: '/admin/pending-users',
    name: 'PendingUsers',
    component: PendingUsers,
    meta: { requiresAdmin: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, from) => {
  const st = useLoginState()
  //全ての画面でチェックしているのが問題なので解決する。
  //toのrequiresAuthがtrueだったらログインしているか判別する為の処理を書くログインしていない場合は/loginにreturnする。
  //ログインしているかどうかを判別する方法を調べる。metaを使用する。
  console.log(JSON.stringify(to) +" 'アクセス先");
  console.log(JSON.stringify(from) +" 'アクセス元");
  console.log(st.$state.user+" 'vuerouterのチェック時にユーザー情報確認")
  console.log(to.meta.requiresAuth+" 'アクセス元が認証必要なページか判断")
  console.log(JSON.stringify(st.$state.user)+" 'st.$stateがnullかを確認")
  if (to.meta.requiresAuth &&  st.$state.user!=null) {
    console.log('認証が必要な画面ですがアクセスしました。')
    return true
  }
  else if (to.meta.requiresAuth && st.$state.user == null) {
    console.log('認証が必要な画面ですがアクセスできませんでした。')
    router.push("/login");
  }
  else {
    console.log('認証が不要な画面です。')
  }
})

export default router