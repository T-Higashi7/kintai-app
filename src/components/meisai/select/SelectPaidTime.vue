<script setup>
const paidTimeModel = defineModel();

</script>

<template>
    <select v-model="paidTimeModel">
        <option :value="30">30</option>
        <option :value="60">60</option>
        <option :value="90">90</option>
        <option :value="120">120</option>
        <option :value="150">150</option>
        <option :value="180">180</option>
        <option :value="210">210</option>
        <option :value="270">270</option>
        <option :value="300">300</option>
        <option :value="330">330</option>
        <option :value="360">360</option>
        <option :value="390">390</option>
        <option :value="420">420</option>
        <option :value="450">450</option>
    </select>
</template>