<script setup>
import { ref, computed, watch } from "vue";
import SelectWorkType from "@select/SelectWorkType.vue";
import SelectWorkTime from "@select/SelectWorkTime.vue";
import SelectReason from "@select/SelectReason.vue";
import SelectPaidTime from "@select/SelectPaidTime.vue";
import { fullWork } from "@meisai/rowFullWorkTimeCalculations";
import { halfWork } from "@meisai/rowHalfWorkTimeCalculations";

/* 定数定義 */
const props = defineProps(["element", "fetching"]);
const emit = defineEmits(["update"]);

const initialRow = {
  startWorkTime: 0,
  endWorkTime: 0,
  workType: "",
  actualWorkingHours: "",
  breakTime: "",
  nightAllowanceHours: "",
  totalWorkHours: "",
  overtimeHours: "",
  nightOvertimeHours: "",
  reason: "",
  paidTime: ""
};

const row = ref({
  ...initialRow
});

const sevenFifteenAM = (7 * 60) + 15; // 7:15 = 435分
const twelveFifteenPM = (12 * 60) + 15; // 12:15 = 735分
const fiveFortyFivePM = (17 * 60) + 45; // 17:55 = 1065分
const nineFifteenPM = (21 * 60) + 15; // 21:15 = 1275分
const firstShiftStartTime = ref(sevenFifteenAM);
const firstShiftEndTime = ref(twelveFifteenPM);

/* 勤務種別ごとの処理をまとめたオブジェクト */
const workTypeActions = {
  //日勤
  fullShiftDay: () => {
    firstShiftStartTime.value = sevenFifteenAM;
  },
  //日勤後に当直
  fullShiftDayAfterOnCall: () => {
    // 勤務開始を8:15、終了を17:00に固定
    row.value.startWorkTime = (8 * 60) + 15; // 8:15 = 495分
    row.value.endWorkTime = (17 * 60) + 15;  // 17:00 = 1020分
  },
  //夜勤
  fullShiftNight: () => {
    firstShiftStartTime.value = fiveFortyFivePM;
  },
  //午前半休
  halfMorningOff: () => {
    firstShiftStartTime.value = sevenFifteenAM;
  },
  paidLeave: () => {
    row.value.paidTime = 480; // paidLeave は 480分
  },
  halfMorningPaidLeave: () => {
    row.value.paidTime = 240; // halfMorningPaidLeave は 240分
  },
  halfAfternoonPaidLeave: () => {
    row.value.paidTime = 240; // halfAfternoonPaidLeave は 240分
  },
  fullNightWithTimePaidLeave: () => {
    firstShiftStartTime.value = fiveFortyFivePM;
    firstShiftEndTime.value = nineFifteenPM;
  }

  // 必要な場合はさらに勤務種別の処理を追加
};

watch(
  () => props.element,
  (newElement) => {
    console.log('明細コピー', newElement);
    row.value = { ...newElement };
    console.log('受け取った startWorkTime:', row.value.startWorkTime);
    // 勤務種別に応じた処理を実行
    changeWorkType();
  },
  { immediate: true }
);


/* 勤務開始時間と終了時間が必要な勤務種別かの判定 */
const shouldShowWorkTime = computed(() => {
  return ['fullShiftDay', 'fullShiftNight', 'halfMorningOff', 'halfAfternoonOff', 'fullDayWithTimePaidLeave', 'fullNightWithTimePaidLeave'].includes(row.value.workType);
});

/* 有給時間選択が必要な勤務種別かの判定 */
const shouldShowPaidTime = computed(() => {
  return ['fullDayWithTimePaidLeave', 'fullNightWithTimePaidLeave'].includes(row.value.workType);
});


/* 関数定義 */
function changeWorkType() {
  // オブジェクトを使って勤務種別の処理を実行
  if (workTypeActions[row.value.workType]) {
    workTypeActions[row.value.workType]();  // 対応する処理を実行
  }
  emitUpdate();
}

function resetRow() {
  row.value = { ...initialRow };
  emitUpdate();
}

/* full勤務の関数とhalf勤務の計算関数のどちらを呼ぶかを判定する */
function calculation(workType) {
  if (workType.startsWith("full")) {
    // firstShiftEndTime.value = firstShiftStartTime.value + (60 * 9);
    fullWorkCalculation();
  } else if (workType.startsWith("half")) {
    console.log('117行目', workType)
    // firstShiftEndTime.value = firstShiftStartTime.value + (60 * 4)
    halfWorkCalculation();
  }
  emitUpdate()
}

/* full勤務の場合の計算 */
function fullWorkCalculation() {
  const { startWorkTime, endWorkTime } = row.value;
  row.value.actualWorkingHours = fullWork.calculateActualWorkingHours(startWorkTime, endWorkTime);
  row.value.nightAllowanceHours = fullWork.calculateNightAllowanceHours(startWorkTime, endWorkTime);
  row.value.totalWorkHours = fullWork.calculateTotalWorkHours(startWorkTime, endWorkTime);
  row.value.overtimeHours = fullWork.calculateOvertimeHours(row.value.totalWorkHours, row.value.workType);
  row.value.nightOvertimeHours = fullWork.calculateNightOvertimeHours(endWorkTime, row.value.totalWorkHours);
  row.value.breakTime = fullWork.calculateBreakTime(row.value.totalWorkHours);
}

/* 半日勤務の場合の計算 */
function halfWorkCalculation() {
  const { startWorkTime, endWorkTime } = row.value;
  row.value.actualWorkingHours = halfWork.calculateActualWorkingHours(startWorkTime, endWorkTime);
  row.value.nightAllowanceHours = halfWork.calculateNightAllowanceHours(startWorkTime, endWorkTime);
  row.value.totalWorkHours = halfWork.calculateTotalWorkHours(startWorkTime, endWorkTime);
  row.value.overtimeHours = halfWork.calculateOvertimeHours(row.value.totalWorkHours, row.value.workType);
  row.value.nightOvertimeHours = halfWork.calculateNightOvertimeHours(endWorkTime, row.value.totalWorkHours);
  row.value.breakTime = halfWork.calculateBreakTime(row.value.totalWorkHours);
}

function emitUpdate() {
  emit("update", {
    day: props.element.day,
    workType: row.value.workType,
    startWorkTime: row.value.startWorkTime,
    endWorkTime: row.value.endWorkTime,
    actualWorkingHours: row.value.actualWorkingHours,
    nightAllowanceHours: row.value.nightAllowanceHours,
    breakTime: row.value.breakTime,
    overtimeHours: row.value.overtimeHours,
    nightOvertimeHours: row.value.nightOvertimeHours,
    paidTime: row.value.paidTime
  });
}
</script>

<template>
  <td>{{ element.day }}</td>
  <td :class="{ blue: element.isSaturday, red: element.isSunday }">{{ element.week }}</td>
  <td>
    <SelectWorkType v-model="row.workType" @change="changeWorkType" />
  </td>
  <td v-if="row.workType === 'fullShiftDayAfterOnCall'">
    <!-- 勤務種別が fullShiftDayAfterOnCall の場合、勤務時間を固定表示 -->
    <span>8:00～17:00</span>
  </td>
  <td v-else-if="shouldShowWorkTime">
    <!-- 通常の勤務開始・終了時間選択 -->
    <SelectWorkTime v-model="row.startWorkTime" :firstShiftTime="firstShiftStartTime" :workType="row.workType"
      @change="calculation(row.workType)" />
    <SelectWorkTime v-model="row.endWorkTime" :firstShiftTime="firstShiftEndTime" :workType="row.workType"
      @change="calculation(row.workType)" />
  </td>
  <td v-else>
    {{ }}
  </td>
  <td>{{ row.actualWorkingHours }}</td>
  <td>{{ row.breakTime }}</td>
  <td>{{ row.overtimeHours }}</td>
  <td>{{ row.nightAllowanceHours }}</td>
  <td>{{ row.nightOvertimeHours }}</td>
  <td v-if="shouldShowWorkTime">
    <SelectReason v-model="row.reason" />
  </td>
  <td v-else>
    {{ }}
  </td>
  <!-- 有給時間の選択を表示するか、固定の値を表示する -->
  <td v-if="shouldShowPaidTime">
    <SelectPaidTime v-model="row.paidTime" @change="calculation(row.workType)" />
  </td>
  <td v-else>
    {{ row.paidTime }}
  </td>
  <td>
    <button class="btn btn-outline-dark" @click="resetRow">明細削除</button>
  </td>
</template>

<style>
td {
  border: solid 1px green;
}

.blue {
  color: #5688A2;
}

.red {
  color: #E84025;
}
</style>
