<script setup>
import axios from "axios";
import { useRouter } from 'vue-router';
import { useLoginState } from '../store/index.js';
const router = useRouter()
const st = useLoginState()

//ログアウト処理
function logout() {
    axios.post("http://127.0.0.1:8000/api/logout")
        .then((response) => {
            st.$state.user = null
            console.log(JSON.stringify(st.$state.user) + " 'ログアウトした時にユーザー情報をnullに")
            router.push("/login");
        })
        .catch((error) => {
            console.log(error);
        });
}
</script>

<template>
    <button class="btn" @click="logout()">Logout</button>
</template>

<style scoped>
.btn {
    margin: 10px;
    background-color: #342F2F;
    color: white;
}
</style>