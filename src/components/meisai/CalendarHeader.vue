<script setup>
/* インポート */
import dayjs from 'dayjs';
import Logout from "../Logout.vue";
import { ref, defineEmits } from "vue";
import { useLoginState } from '../../store/index.js';

/* 定数定義 */
const loginState = useLoginState();
const displayDate = ref(dayjs());
const displayDateString = ref(displayDate.value.format("YYYY年MM月"));
const submitter = loginState.$state.user;
const emit = defineEmits([
  "changed-month",
  "save-temporary-attendance-for-month",
  "submit-monthly-attendance", // ← この行を追加
  "fetch-monthly-attendance",
  "show-Pending-Users"
]);

/* 関数定義 */
/* 表示月を一か月前にする この時入力している明細があれば初期化 */
const goPrevDisplayMonth = () => {
  displayDate.value = displayDate.value.add(-1, "month");
  displayDateString.value = displayDate.value.format("YYYY年MM月");
  emit("changed-month", displayDate.value);
  fetchMonthlyAttendance(); // 月変更後に自動で明細読み込みを実行
};

/* 表示月を一か月後にする */
const goNextDisplayMonth = () => {
  displayDate.value = displayDate.value.add(+1, "month");  // displayDateに再代入
  displayDateString.value = displayDate.value.format("YYYY年MM月");
  emit("changed-month", displayDate.value);
  fetchMonthlyAttendance(); // 月変更後に自動で明細読み込みを実行
};

/* 親コンポーネント(MeisaiTotal.vue)にイベント送信するデータを作成 */
function createEmitData() {
  return {
    year: displayDate.value.format("YYYY"),
    month: displayDate.value.format("MM"),
    submitter: submitter.name,
  };
}

// 提出イベント発火
function submitMonthlyAttendance() {
  emit("submit-monthly-attendance", createEmitData());
}

// 一時保存イベント発火
function saveTemporaryAttendance() {
  emit("save-temporary-attendance-for-month", createEmitData());
}

// 明細読み込みイベント発火
function fetchMonthlyAttendance() {
  emit("fetch-monthly-attendance", createEmitData());
}

// 承認待ちユーザー一覧表示のイベント発火
function showPendingUsers() {
  emit("show-Pending-Users", createEmitData());
}


/* 表示しているカレンダーの表示月が今月か判断する。 */
/* 今月(true)の場合は次月ボタンを表示しないようにする。*/
const judgeGoNextDisplayMonth = () => {
  return !displayDate.value.isSame(dayjs(), "month");
};
</script>

<template>
  <div id="wrapper" class="wrapper">
    <header class="header-main">
      <div class="header-item">
        {{ displayDateString }}
        提出者：{{ submitter.name }}
        <button type="button" class="btn" @click="goPrevDisplayMonth">
          前月
        </button>
        <button type="button" class="btn" @click="goNextDisplayMonth" v-if="judgeGoNextDisplayMonth()">
          次月
        </button>

        <!-- 提出ボタン -->
        <button type="button" class="btn" @click="submitMonthlyAttendance">提出</button>

        <!-- 一時保存ボタン -->
        <button type="button" class="btn" @click="saveTemporaryAttendance">一時保存</button>

        <!-- 承認待ちユーザー一覧ボタン -->
        <button v-if="submitter.admin == 1" type="button" class="btn" @click="showPendingUsers">承認待ちユーザー一覧</button>

        <Logout></Logout>

      </div>
    </header>
  </div>
</template>
<style scoped>
.wrapper {
  width: 100%;
  font-family: "Noto Sans JP", "ヒラギノ角ゴ Pro W", "Hiragino Kaku Gothic Pro",
    "メイリオ", "游ゴシック", "游ゴシック体", sans-serif;
  overflow: hidden;
}

.header-main {
  width: 100%;
  height: 70px;
  background: #394E22;
  justify-content: center;
  align-items: center;
}

.header-item {
  color: white;
  text-align: center;
  font-size: 12px;
}

.btn {
  margin: 10px;
  background-color: #342F2F;
  color: white;
}
</style>
