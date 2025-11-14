<script setup lang="ts">
  import AuthLayout from "@/views/auth/AuthLayout.vue";

  const authLayout = AuthLayout;
</script>

<template>
  <component :is="authLayout">
    <router-view />
  </component>
</template>

<style scoped>
body {
  @apply max-w-[100dvw] overflow-hidden;
}
</style>
