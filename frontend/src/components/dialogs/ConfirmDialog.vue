<script setup lang="ts">
import { defineProps, defineEmits } from 'vue';
import { LogOut, X } from 'lucide-vue-next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const props = defineProps<{
  isVisible: boolean;
  title: string;
  description: string;
  confirmText: string;
}>();

const emit = defineEmits(['confirm', 'cancel']);

const confirmLogout = () => {
  emit('confirm');
};

const cancelLogout = () => {
  emit('cancel');
};
</script>

<template>
  <div
      v-if="isVisible"
      class="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50"
      @click.self="cancelLogout"
  >
    <Card class="w-full max-w-sm mx-4">
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>{{ title }}</CardTitle>
          <Button variant="ghost" size="icon" @click="cancelLogout">
            <X class="h-4 w-4" />
          </Button>
        </div>
        <CardDescription>
          {{ description }}
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="flex justify-end gap-2">
          <Button variant="outline" @click="cancelLogout">
            Anuluj
          </Button>
          <Button @click="confirmLogout">
            <LogOut class="mr-2 h-4 w-4" />
            {{ confirmText }}
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
