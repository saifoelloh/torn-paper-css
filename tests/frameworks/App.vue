<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>

<template>
  <section class="tp-paper tp-torn-b p-8 pb-14">
    <h1 class="tp-heading text-3xl">Same paper</h1>
    <div class="tp-field mt-4">
      <label class="tp-label" for="name">Name</label>
      <input class="tp-input" id="name" value="Ilham" />
    </div>
    <label class="tp-choice mt-4"><input class="tp-check" type="checkbox" checked /> Send a copy</label>
    <button class="tp-btn tp-btn-primary mt-4" @click="count++">Saved {{ count }}</button>
  </section>
</template>
