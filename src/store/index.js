// import Vue from 'vue'
// import Vuex from 'vuex'

import { defineStore } from 'pinia'


export const useLoginState = defineStore('loginState', {
  state: () => ({
    user: null,
  }),
  actions: {
    setUser(user) {
      this.user = user
      console.log(this.user+" 'ユーザー代入")
    },
    clearUser() {
      this.user = null;
    },
  },
});




//getter でisloggined ユーザーネームが空かどうかでログインを判別する。
// const store = createStore({
//   state () {
//     return {
//       userName: "",
//     }
//   },
//   mutations: {
//     updateUser(state, user) {
//       console.log(user)
//         state.userName = user.userName;
//     }
//   },
//   actions: {
//     auth(context, user) {
//         context.commit('updateUser', user);
//     }
// },
//   modules: {},
// })
// const app = createApp({ /* ルートコンポーネント */ })

//プラグインとしてストアインスタンスをインストールします
// app.use(store)
// console.log(store.state.userToken)

// export default store