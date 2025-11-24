<script setup>
import { defineProps } from 'vue';

const model = defineModel();
const props = defineProps({
  modelValue: String
});

const options = [
  { label: '日勤', value: 'fullShiftDay' },
  { label: '日勤後に当直', value: 'fullShiftDayAfterOnCall' },
  { label: '夜勤', value: 'fullShiftNight' },
  { label: '午前半休', value: 'halfMorningOff' },
  { label: '午後半休', value: 'halfAfternoonOff' },
  { label: '午前有給', value: 'halfMorningPaidLeave' },
  { label: '午後有給', value: 'halfAfternoonPaidLeave' },
  { label: '公休で当直', value: 'shiftOnCallOnHoliday' },
  { label: '公休', value: 'holiday' },
  { label: '有給', value: 'paidLeave' },
  { label: '1日日勤で時間有給', value: 'fullDayWithTimePaidLeave' },
  { label: '1日夜勤で時間有給', value: 'fullNightWithTimePaidLeave' },
  { label: '特休', value: 'specialLeave' },
  { label: '振休', value: 'specialSubstituteLeave' },
  { label: '欠勤', value: 'absence' },
];
</script>

<template>
  <select v-model="model">
    <option v-for="option in options" :key="option.value" :value="option.value">
      {{ option.label }}
    </option>
  </select>
</template>