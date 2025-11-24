<template>
  {{ user.name }}
  <div id="wrapper" class="wrapper">
    <header class="header-main">
      <div class="total-class">
        <div class="title header-item">勤怠表提出</div>
        <button class="button" @click="logout()">Logout</button>
        <div class="header-item">
          提出者：<input type="text" v-model="submitter" />
        </div>
        <!-- <span class="status" v-if="getStatus == 1">進捗：一時保存</span>
          <span class="status" v-if="getStatus == 2">進捗：提出済み</span>
          <span class="status" v-if="getStatus == 3">進捗：差し戻し</span> -->
        <div class="header-item">
          ({{ dispMomentFormat }})
          <button type="button" class="btn btn-success bt" @click="goPrevMonth">
            前月
          </button>
          <button type="button" class="btn btn-success bt" @click="goNextMonth" v-if="calendarMonthCheck == false">
            次月
          </button>
          <button type="button" class="btn btn-success bt" @click="subMission">
            提出
          </button>
          <button type="button" class="btn btn-success bt" @click="temporarilySaved">
            一時保存
          </button>
        </div>

        <div class="header-item">合計勤務日数：{{ totalWork }}日</div>
        <div class="header-item">
          合計従業時間：{{ totalTime }}時間 (内 22時～5時の従業時間：{{
          totalMidnightWorkTime
          }}時間)
        </div>
        <div class="header-item">
          合計残業時間：{{ totalOverTime }}時間(内 22時～5時の残業時間：{{
          totalMidnightOverTime
          }}時間
        </div>
        <div class="header-item">当直回数：{{ totalOndutyWork }}回</div>
        <div class="header-item">夜勤回数：{{ totalNightWork }}回</div>
        <div class="header-item">有給時間：{{ totalPaidTime }}分</div>
      </div>
    </header>
    <main class="table-container">
      <MeisaiTotal :meisaiList="meisaiList" @calculateTotal="calculateResult" />
    </main>
  </div>
</template>

<style>
.header-main {
  width: 100%;
  height: 400px;
  background: #fffcfb;
  position: fixed;
  top: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.total-class {
  width: 80%;
}

.title {
  padding-bottom: 20px;
}

.header-item {
  text-align: center;
  font-size: 24px;
}

.bt {
  margin: 10px;
}

.table-container {
  width: 100%;
  padding-top: 400px;
  display: flex;
  justify-content: center;
}
</style>

<script>
import MeisaiTotal from "./MeisaiTotal.vue";
import axios from "axios";

const subjectMonth = (targetMonth) => {
  //現在の日時のフォーマットを"YYYY年MM"月の形式に変換する。
  return targetMonth.format("YYYY年MM月");
};

//今月の日数を取得　ex)2021年11月30なら30を返す。
const calendarData = (targetMonth) => {
  const numOfMonth = targetMonth.endOf("month").date();
  return numOfMonth;
};

//今月の最初の日の曜日を取得。
const calendarFirstdayWeek = (targetMonth) => {
  // この月の1日の曜日（0~6の数値で取得）(ex:月曜日であれば1を取得)
  const firstWeekDay = targetMonth.startOf("month").weekday();
  return firstWeekDay;
};

//今月のカレンダーのオブジェクトを作成。ex)2021年11月なら30日分のオブジェクト。
const calendarDay = (targetMonth) => {
  let Calendar = {};
  let CalendarArray = [];
  //今月の最初の日の曜日をFirstdayWeekに代入　ex)2021年12月の場合は、1日は水曜日となる為、3を代入。
  let FirstdayWeek = calendarFirstdayWeek(targetMonth);
  //曜日の値を日～月に変換する為の配列を用意する。
  const japanWeek = ["(日)", "(月)", "(火)", "(水)", "(木)", "(金)", "(土)"];
  for (let i = 1; i <= calendarData(targetMonth); i++) {
    Calendar.date = subjectMonth(targetMonth);
    Calendar.day = i;
    Calendar.week = japanWeek[FirstdayWeek];
    //土曜日の場合はisSaturdayをtrueにする。
    //日曜日の場合はisSundayをtrueにする。
    if (Calendar.week == "(土)") {
      Calendar.isSunday = false;
      Calendar.isSaturday = true;
    } else if (Calendar.week == "(日)") {
      Calendar.isSaturday = false;
      Calendar.isSunday = true;
    } else {
      Calendar.isSaturday = false;
      Calendar.isSunday = false;
    }
    Calendar.work = "";
    Calendar.starttime = "";
    Calendar.endtime = "";
    Calendar.workTime = "";
    Calendar.midnightWorkTime = "";
    Calendar.restTime = "";
    Calendar.overTime = "";
    Calendar.midnightOverTime = "";
    Calendar.reason = "";
    Calendar.paidTime = "";
    CalendarArray.push({ ...Calendar });
    if (FirstdayWeek == 6) {
      FirstdayWeek = FirstdayWeek - 6;
    } else {
      FirstdayWeek = FirstdayWeek + 1;
    }
  }
  return CalendarArray;
};

export default {
  components: {
    MeisaiTotal,
  },
  data() {
    return {
      caldendarMonth: null,
      current: 0,
      meisaiList: null,
      totalWork: 0,
      totalTime: 0,
      totalMidnightWorkTime: 0,
      totalOverTime: 0,
      totalMidnightOverTime: 0,
      totalHolidayOverTime: 0,
      totalOndutyWork: 0,
      totalNightWork: 0,
      totalPaidTime: 0,
      submitter: "",
      status: "",
      user: "",
    };
  },

  created() {
    this.meisaiList = calendarDay(moment());
  },
  methods: {
    //対象月を前月にする処理。
    goPrevMonth() {
      this.current--;
      this.meisaiList = calendarDay(moment().add(this.current, "months"));
    },
    //対象月を次月にする処理。
    goNextMonth() {
      this.current++;
      this.meisaiList = calendarDay(moment().add(this.current, "months"));
    },
    //月の合計計算結果を子から受け取り表示。
    calculateResult(calculateTotal) {
      console.log(calculateTotal);
      this.totalWork = calculateTotal.totalWork;
      this.totalTime = calculateTotal.totalTime;
      this.totalMidnightWorkTime = calculateTotal.totalMidnightWorkTime;
      this.totalOverTime = calculateTotal.totalOverTime;
      this.totalMidnightOverTime = calculateTotal.totalMidnightOverTime;
      this.totalHolidayOverTime = calculateTotal.totalHolidayOverTime;
      this.totalOndutyWork = calculateTotal.totalOndutyWork;
      this.totalNightWork = calculateTotal.totalNightWork;
      this.totalPaidTime = calculateTotal.totalPaidTime;
    },
    //一時保存
    temporarilySaved() {
      //提出者が未入力の場合は一時保存に失敗する。
      if (this.submitter == null) {
        alert("提出者が未入力の為、一時保存に失敗しました。");
      } else {
        //一時保存ボタンを押した時はstatusを1(一時保存)に更新する。
        const momentYear = this.dispMoment.year();
        const momentMonth = this.dispMoment.month() + 1;
        this.status = 1;
        const url = `http://127.0.0.1:8000/api/submission/${momentYear}/${momentMonth}`;
        //エンドポイントにクエリパラメータでpostでリクエストを送信する。
        axios
          .post(url, {
            data: this.meisaiList,
            status: this.status,
            submitter: this.submitter,
          })
          //送信結果をレスポンスという引数で受け取る。
          .then((response) => {
            console.log(response);
          });
        alert("入力データを一時保存しました。");
      }
    },

    //保存読み込み
    //表示月で最も直近に一時保存されたデータを取得する。
    read() {
      const momentYear = this.dispMoment.year();
      const momentMonth = this.dispMoment.month() + 1;
      const url = `http://127.0.0.1:8000/api/kintai/${momentYear}/${momentMonth}`;
      axios.get(url).then((response) => {
        if (response.data.kintai === undefined) {
          this.meisaiList = calendarDay(moment());
        } else {
          this.meisaiList = response.data.kintai;
        }
        this.submitter = response.data.submitter;
        //this.getStatus = response.data.status;
      });
      // axios.get(url).then(response => {this.readData = response.data.results})
    },

    //提出
    subMission() {
      if (this.submitter == null) {
        alert("提出者が未入力の為、提出に失敗しました。");
      } else {
        const momentYear = this.dispMoment.year();
        const momentMonth = this.dispMoment.month() + 1;
        //statusを2(提出)に更新する。
        this.status = 2;
        const url = `http://127.0.0.1:8000/api/submission/${momentYear}/${momentMonth}`;
        //エンドポイントにクエリパラメータでpostでリクエストを送信する。
        const data = {
          data: this.meisaiList,
          status: this.status,
          submitter: this.submitter,
        };
        axios.post(url, data).then((response) => {
          //送信結果をレスポンスという引数で受け取る。
          console.log(response);
        });
        alert("入力データを提出しました。");
      }
    },
    logout() {
      axios
        .post("http://127.0.0.1:8000/api/logout")
        .then((response) => {
          console.log(response);
          this.$store.dispatch("auth", {
            userStatus: false
          });
          this.$router.push("/login");
        })
        .catch((error) => {
          console.log(error);
        });
    },
  },
  computed: {
    //表示月を作成する。
    dispMoment: function () {
      //現在の日時からcurrentプロパティをの数値分の月数を引く。
      return moment().add(this.current, "months");
    },
    //表示しているカレンダーが現在月と一致しているかチェック
    calendarMonthCheck: function () {
      const month = moment();
      return this.dispMoment == month;
    },
    dispMomentFormat: function () {
      //現在の日時のフォーマットを"YYYY年MM"月の形式に変換する。
      return this.dispMoment.format("YYYY年MM月");
    },
  },
};
</script>
