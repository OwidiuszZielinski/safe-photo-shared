<script setup lang="ts">
  import AuthLayout from "@/views/auth/AuthLayout.vue";
  import { Toaster } from '@/components/ui/sonner'
  import 'vue-sonner/style.css'

  const authLayout = AuthLayout;
</script>

<template>
  <component :is="authLayout">
    <router-view />
  </component>
  <Toaster position="top-center" visible-toasts="1" closeButton/>
</template>

<style scoped>
body {
  @apply max-w-[100dvw] overflow-hidden;
}
</style>
