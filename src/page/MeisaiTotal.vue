<script setup>
/* インポート */
import Row from "@meisai/Row.vue";
import dayjs from 'dayjs';
import CalendarHeader from "@meisai/CalendarHeader.vue";
import { useLoginState } from '../store/index.js';
import { ref, computed, nextTick, onMounted } from "vue";
import {
  changeDispFormatOFMonth,
  getDayInTheMonth,
  getDayOfWeekOfFirstDay,
  makeCalendarObjectArray,
} from "@meisai/makeCalendar";
import {
  calculateTotalWorkDays,
  calculateTotalNightShiftDays,
  calculateTotalActualWorkingHours,
  calculateTotalOvertimeHours,
  calculateTotalNightAllowanceHours,
  calculateTotalNightOvertimeHours,
  calculateTotalOnCallCount,
  calculateTotalOvertimeOnLegalHolidays,
  calculateTotalPaidTime
} from "@meisai/workSummaryCalculations";

import { useRouter } from 'vue-router'
const router = useRouter(); // ✅ Vue Router のインスタンスを取得

import axios from 'axios';

/* ログイン情報 */
const loginState = useLoginState();
const submitter = ref(null);

/* ref定義 */
const meisaiList = ref([]);
const totalWorkDays = ref(0);
const totalNightShiftDays = ref(0);
const totalActualWorkingHours = ref(0);
const totalOvertimeHours = ref(0);
const totalNightAllowanceHours = ref(0);
const totalNightOvertimeHours = ref(0);
const totalOnCallCount = ref(0);
const totalOvertimeOnLegalHolidays = ref(0)
const totalPaidTime = ref(0);
const displayMode = ref('first'); // 'first' または 'second'
const meisaiStatus = ref(0);

/* 15日までと16日以降のリストに分割 */
const firstHalf = computed(() => meisaiList.value?.filter(element => element.day <= 15) || []);
const secondHalf = computed(() => meisaiList.value?.filter(element => element.day > 15) || []);

function toggleDisplayMode(mode) {
  displayMode.value = mode;
}

/* カレンダーを作成する */
const makeCalendar = (month) => {
  const formattedMonth = changeDispFormatOFMonth(month);
  const dayInTheMonth = getDayInTheMonth(month);
  const dayOfWeekOfFirstDay = getDayOfWeekOfFirstDay(month);
  meisaiList.value = makeCalendarObjectArray(
    formattedMonth,
    dayInTheMonth,
    dayOfWeekOfFirstDay
  );
  console.log('カレンダー作成', meisaiList.value)
};

// メッセージを表示するためのcomputedプロパティ
const statusMessages = computed(() => {
  switch (meisaiStatus.value) {
    case 1:
      return '一時保存';
    case 2:
      return '提出済み';
    default:
      return '';
  }
});

/* find関数でmeisaiListの更新対象行を見つけて更新後、totalCalculate関数を呼び出す。 */
function updateMeisai(meisai) {
  // 対象の明細を検索
  const foundMeisai = meisaiList.value.find(element => element.day === meisai.day);
  // 該当する明細が存在する場合のみ更新
  if (foundMeisai) {
    // 一括でプロパティを更新
    Object.assign(foundMeisai, {
      workType: meisai.workType,
      startWorkTime: meisai.startWorkTime,
      endWorkTime: meisai.endWorkTime,
      actualWorkingHours: meisai.actualWorkingHours,
      breakTime: meisai.breakTime,
      overtimeHours: meisai.overtimeHours,
      nightAllowanceHours: meisai.nightAllowanceHours,
      nightOvertimeHours: meisai.nightOvertimeHours,
      paidTime: meisai.paidTime
    });
    // console.log('更新された明細', foundMeisai);
  } else {
    console.warn(`日付 ${meisai.day} の明細が見つかりませんでした。`);
  }
  // 再描画を強制するために配列全体を更新
  meisaiList.value = [...meisaiList.value];
  // 合計計算の再実行
  totalCalculate();
}

function totalCalculate() {
  totalWorkDays.value = calculateTotalWorkDays(meisaiList.value);
  totalNightShiftDays.value = calculateTotalNightShiftDays(meisaiList.value);
  totalActualWorkingHours.value = calculateTotalActualWorkingHours(meisaiList.value);
  totalOvertimeHours.value = calculateTotalOvertimeHours(meisaiList.value);
  totalNightAllowanceHours.value = calculateTotalNightAllowanceHours(meisaiList.value);
  totalNightOvertimeHours.value = calculateTotalNightOvertimeHours(meisaiList.value);
  totalOnCallCount.value = calculateTotalOnCallCount(meisaiList.value);
  totalOvertimeOnLegalHolidays.value = calculateTotalOvertimeOnLegalHolidays(meisaiList.value);
  totalPaidTime.value = calculateTotalPaidTime(meisaiList.value);
}

/* 月次勤怠の一時保存 */
function submitTemporaryAttendanceForMonth(sendData) {
  console.log("明細リスト:", meisaiList.value);
  console.log("送信データ:", sendData);

  if (meisaiStatus.value === 2) {
    alert("提出済みの為、一時保存できませんでした。再提出の場合は提出の取り下げを上長に依頼してください。");
    return;
  }
  const url = `http://127.0.0.1:8000/api/submission/${sendData.year}/${sendData.month}`;

  axios.post(url, {
    data: meisaiList.value,
    submitter: sendData.submitter,
    status: 1,
  })
    .then((response) => console.log("レスポンス:", response))
    .catch((error) => console.error("エラー:", error));

  meisaiStatus.value = 1;
  alert("入力データを一時保存しました。");
}

/* 月次勤怠の提出 */
function submitMonthlyAttendance(sendData) {
  if (meisaiStatus.value === 2) {
    alert("提出済みの為、提出できませんでした。再提出の場合は提出の取り下げを上長に依頼してください。");
    return;
  }
  const url = `http://127.0.0.1:8000/api/submission/${sendData.year}/${sendData.month}`;
  //エンドポイントにクエリパラメータでpostでリクエストを送信する。
  axios.post(url, {
    data: meisaiList.value,
    submitter: sendData.submitter,
    status: 2
  })
    //送信結果をレスポンスという引数で受け取る。
    .then((response) => {
      console.log("送信結果", response);
    });
  meisaiStatus.value = 2;
  alert("入力データを提出しました。");
}

/* 月次勤怠の明細読み込み */
function fetchMonthlyAttendance(sendData) {
  console.log("sendData", sendData)
  console.log("受け取る前", meisaiList.value)
  // fetching.value = true;
  const url = `http://127.0.0.1:8000/api/get/${sendData.year}/${sendData.month}`;
  axios.post(url, {
    submitter: sendData.submitter,
  })
    //送信結果をレスポンスという引数で受け取る。
    .then((response) => {
      console.log('APIレスポンス:', response.data.attendance);
      if ((response.data.attendance) === undefined) {
        meisaiStatus.value = 0
      } else {
        console.log('更新前', meisaiList.value);
        const receivedData = response.data.attendance.map((item) => {
          return {
            day: item.day || "",
            date: item.date || "",
            week: item.week || "",
            reason: item.reason || "",
            endWorkTime: item.endWorkTime || 0,
            startWorkTime: item.startWorkTime || 0,
            isSunday: item.isSunday || false,
            isSaturday: item.isSaturday || false,
            overtimeHours: item.overtimeHours || 0,
            actualWorkingHours: item.actualWorkingHours || 0,
            nightOvertimeHours: item.nightOvertimeHours || 0,
            nightAllowanceHours: item.nightAllowanceHours || 0,
            paidTime: item.paidTime || "",
            workType: item.workType || "",
            breakTime: item.breakTime || ""
          }
        });
        console.log('整形後データ:', receivedData);
        meisaiList.value = [...receivedData];
        meisaiStatus.value = response.data.status;
        console.log(meisaiStatus.value)

        console.log('更新後', meisaiList.value);

        nextTick(() => {
          console.log("UI更新完了", meisaiList.value);
        });
      }
    })
}

/* 承認待ちユーザー一覧の取得(提出済み状態のユーザー一覧の取得　タブを作って画面遷移) */
function showPendingUsers(sendData) {
  console.log(sendData)
  const routeData = router.resolve('/admin/pending-users');
  window.open(routeData.href, '_blank');

  const url = `http://127.0.0.1:8000/api/admin/pending-users/`;
  //エンドポイントにクエリパラメータでpostでリクエストを送信する。
  axios.get(url)
    //送信結果をレスポンスという引数で受け取る。
    .then(response => {
      console.log("承認待ちユーザー取得成功:", response.data);
    })
    .catch(error => {
      console.error("エラー発生:", error.response ? error.response.data : error.message);
    });
}


/*onMounted でログイン状態をチェックしてログイン時に実行 */
onMounted(() => {
  submitter.value = loginState.$state.user;
  if (submitter.value) {
    fetchMonthlyAttendance({
      year: dayjs().format("YYYY"),
      month: dayjs().format("MM"),
      submitter: loginState.$state.user,
    });
  }
});

/* makeCalendar関数を呼び出し、カレンダー部分を作成する。 */
makeCalendar(dayjs());

</script>
<template>

  <CalendarHeader @changed-month="makeCalendar" @save-temporary-attendance-for-month="submitTemporaryAttendanceForMonth"
    @submit-monthly-attendance="submitMonthlyAttendance" @fetch-monthly-attendance="fetchMonthlyAttendance"
    @show-Pending-Users="showPendingUsers" />

  <section id="meisai-total" class="meisai-total-class">
    <!-- 横並びにするためのラッパー -->
    <div class="container-wrapper">

      <!-- 左側の列：ボタンと合計項目 -->
      <div class="left-column">
        <div class="button-group">
          <button @click="toggleDisplayMode('first')" :disabled="displayMode === 'first'">
            1日～15日
          </button>
          <button @click="toggleDisplayMode('second')" :disabled="displayMode === 'second'">
            16日以降
          </button>
        </div>
        <!-- 合計項目の表示エリア -->
        <div class="total-item-container">
          <div class="total-item">・合計勤務日数：{{ totalWorkDays }}日</div>
          <div class="total-item">
            ・合計従業時間：{{ totalActualWorkingHours }}時間 (内 22時～5時の従業時間：{{ totalNightAllowanceHours }}時間)
          </div>
          <div class="total-item">
            ・合計残業時間：{{ totalOvertimeHours }}時間(内 22時～5時の残業時間：{{ totalNightOvertimeHours }}時間)
          </div>
          <div class="total-item">・当直回数：{{ totalOnCallCount }}回</div>
          <div class="total-item">・夜勤回数：{{ totalNightShiftDays }}回</div>
          <div class="total-item">・有給時間：{{ totalPaidTime }}分</div>
        </div>
      </div>


      <!-- 右側の列：カレンダー表示 -->
      <div>
        <!-- 1日～15日テーブル -->
        <h3 v-if="displayMode === 'first'">1日～15日 <span>{{ statusMessages }} </span></h3>
        <div v-if="displayMode === 'first'" class="table-container" style="max-height: 80vh;">
          <table :class="{ disabled: meisaiStatus === 2 }">
            <thead class="table-header">
              <tr>
                <th class="attribute">日付</th>
                <th class="attribute">曜日</th>
                <th class="attribute">勤務区分</th>
                <th class="attribute">勤務時間</th>
                <th class="attribute">従業時間</th>
                <th class="attribute">休憩</th>
                <th class="attribute">残業時間</th>
                <th class="attribute">22時～5時従業</th>
                <th class="attribute">22時～5時残業</th>
                <th class="attribute">備考</th>
                <th class="attribute">有給</th>
                <th class="attribute">削除</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(element, index) of firstHalf" :key="index">
                <Row :element="element" @update="updateMeisai" />
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 16日～月末テーブル -->
        <h3 v-if="displayMode === 'second'">16日～月末 {{ statusMessages }}</h3>
        <div v-if="displayMode === 'second'" class="table-container" style="max-height: 80vh;">
          <table :class="{ disabled: meisaiStatus === 2 }">
            <thead class="table-header">
              <tr>
                <th class="attribute">日付</th>
                <th class="attribute">曜日</th>
                <th class="attribute">勤務区分</th>
                <th class="attribute">勤務時間</th>
                <th class="attribute">従業時間</th>
                <th class="attribute">休憩</th>
                <th class="attribute">残業時間</th>
                <th class="attribute">22時～5時従業</th>
                <th class="attribute">22時～5時残業</th>
                <th class="attribute">備考</th>
                <th class="attribute">有給</th>
                <th class="attribute">削除</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(element, index) of secondHalf" :key="index">
                <Row :element="element" @update="updateMeisai" />
              </tr>
            </tbody>
          </table>
        </div>
      </div>


    </div>
  </section>
</template>

<style scoped>
/* 2列のレイアウト */
.container-wrapper {
  display: flex;
  width: 100%;
  gap: 20px;
  padding: 20px;
  box-sizing: border-box;
}

.left-column {
  width: 30%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.button-group {
  display: flex;
  gap: 10px;
}

.total-item-container {
  max-height: 80vh;
  overflow-y: auto;
  background-color: white;
  text-align: left;
  padding: 10px;
}

tbody {
  border-color: white
}

.right-column {
  width: 70%;
}

.table-container {
  display: flex;
  justify-content: center;
  max-height: 80vh;
  overflow-y: auto;
}

.table-header th {
  position: sticky;
  top: 0;
  padding: 2px;
  font: 1rem solid;
  text-align: center;
  background-color: #394E22;
  ;
  color: white;
}

td,
th {
  padding: 2px;
  font-size: 1rem;
  text-align: center;

}

.attribute {
  border: 1px solid #ddd;
}

.disabled {
  pointer-events: none;
  /* クリックイベントを無効化 */
  opacity: 0.6;
  /* 視覚的に無効状態を示す */
}
</style>