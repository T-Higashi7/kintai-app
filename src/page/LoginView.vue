<script setup>
import axios from "axios";
import { ref } from 'vue'
import { useLoginState } from '../store/index.js'
import { useRouter } from 'vue-router'
const router = useRouter()
const loginState = useLoginState()
const email = ref("")
const password = ref("")
const getUserMessage = ref("")


function login() {
  axios.get("http://localhost:8000/sanctum/csrf-cookie", {
    withCredentials: true,
  })
    .then((res) => {
      axios
        .post(
          "http://localhost:8000/api/login",
          {
            email: email.value,
            password: password.value,
          },
          { withCredentials: true }
        )
        .then((res) => {
          console.log(res.status + " 'ログイン")

          if (res.status == 204) {
            getUserMessage.value = "ログインに成功しました。";
            axios.get("http://localhost:8000/api/user", {
              withCredentials: true,
            })
              //res.dataをそのままstoreに送る。
              //thenの中はサーバーから返信がかえって来た時に処理を行う。その次の命令(router.push)を実行する。
              .then((res) => {
                console.log(res)
                loginState.setUser(res.data)
                router.push("/content");
              })
          } else {
            getUserMessage.value =
              "ユーザーIDまたはパスワードが異なります。";
          }
        })
        .catch((err) => {
          console.log(err);
          getUserMessage.value = "ログインに失敗しました！";
        });
    })
}
</script>

<template>
  <div id="wrapper" class="wrapper">
    <div>
      <h2>ログイン画面</h2>
      <p class="mt-2 text-danger">{{ getUserMessage }}</p>
      <form @submit.prevent="login">
        <label><input v-model="email" placeholder="email" /></label>
        <label><input v-model="password" placeholder="password" /></label>
        <br />
        <button type="submit">ログイン</button>
      </form>
    </div>
  </div>
</template>
