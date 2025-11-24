<!-- 計算したシフトをRow.vueから送るか検討。 -->

<script setup>
import { computed, watch } from "vue";
// v-modelを定義。デフォルトの初期値を0にする（必要に応じて変更可能）
const model = defineModel(0, { type: Number });

const props = defineProps({
  firstShiftTime: Number,  // シフトの開始時間
});

// シフトを作成する関数
const generateShifts = (startTime) => {
  return Array.from({ length: 33 }, (_, i) => {
    const valueTime = startTime + i * 30;
    const hours = Math.floor(valueTime / 60);
    const minutes = valueTime % 60;
    const formattedHour = hours >= 24 ? hours - 24 : hours;
    return {
      time: `${formattedHour}:${minutes.toString().padStart(2, '0')}`,
      value: valueTime,
    };
  });
};

// props.firstShiftTimeに基づいてシフトのリストを生成
const shifts = computed(() => generateShifts(props.firstShiftTime));

// デバッグログで選択された値を確認
watch(model, (newValue) => {
  console.log('現在の選択:', newValue);
});

watch(shifts, (newShifts) => {
  console.log('生成されたシフト:', newShifts.map(shift => shift.value));
});
</script>

<template>
  <select v-model="model">
    <option v-for="shift in shifts" :key="shift.value" :value="shift.value">
      {{ shift.time }}
    </option>
  </select>
</template>