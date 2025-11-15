<script setup lang="ts">
import { Upload } from "lucide-vue-next";
import { Button } from "@/components/ui/button";

const emit = defineEmits<{
  (e: 'click'): void;
}>();
</script>

<template>
  <Button
      size="lg"
      class="fixed bottom-6 right-6 rounded-full shadow-xl h-14 p-0 bg-primary hover:bg-primary/90 transition-colors z-40 cursor-pointer"
      @click="emit('click')"
  >
    <Upload class="h-6 w-6 text-white" />
    Dodaj zdjęcia
  </Button>
</template>
