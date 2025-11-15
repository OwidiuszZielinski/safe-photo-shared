<script setup lang="ts">
import { ref, computed, defineProps, defineEmits, watch } from 'vue';
import { X, Share2 } from 'lucide-vue-next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {getUserEmail} from "@/utils/keycloak";

const props = defineProps<{
  isVisible: boolean;
  selectedCount: number;
}>();

const emit = defineEmits(['confirm', 'cancel']);

const shareUserEmail = ref('');
const errorMessage = ref('');

const shareDescription = computed(() => {
  const count = props.selectedCount;
  const word = count === 1 ? 'zdjęcie' : 'zdjęć';
  return `Udostępnij ${count} ${word} użytkownikowi`;
});

const cancelShare = () => {
  shareUserEmail.value = '';
  errorMessage.value = '';
  emit('cancel');
};

const confirmShare = () => {
  const email = shareUserEmail.value.trim();
  errorMessage.value = '';

  if (!email) {
    return;
  }

  if (email === getUserEmail()) {
    errorMessage.value = 'Nie możesz udostępnić plików samemu sobie.';
    return;
  }

  if (!email.includes('@') || !email.includes('.')) {
    errorMessage.value = 'Wprowadź prawidłowy adres email.';
    return;
  }

  emit('confirm', email);
  shareUserEmail.value = '';
};

watch(shareUserEmail, () => {
  if (errorMessage.value) {
    errorMessage.value = '';
  }
});
</script>

<template>
  <div
      v-if="isVisible"
      class="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50"
      @click.self="cancelShare"
  >
    <Card class="w-full max-w-md mx-4">
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>Udostępnij zdjęcia</CardTitle>
          <Button variant="ghost" size="icon" @click="cancelShare">
            <X class="h-4 w-4" />
          </Button>
        </div>
        <CardDescription>
          {{ shareDescription }}
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <div>
          <label for="user-email" class="block text-sm font-medium mb-2">
            Email użytkownika
          </label>
          <Input
              id="user-email"
              v-model="shareUserEmail"
              type="email"
              placeholder="Wpisz email użytkownika"
              class="w-full"
              :class="{ 'border-red-500': errorMessage }"
              @keyup.enter="confirmShare"
          />

          <p v-if="errorMessage" class="mt-2 text-sm text-red-500">
            {{ errorMessage }}
          </p>

          <p v-else class="mt-2 text-xs text-gray-500">
            Wpisz adres email użytkownika, któremu chcesz udostępnić zdjęcia
          </p>
        </div>

        <div class="flex justify-end gap-2">
          <Button variant="outline" @click="cancelShare">
            Anuluj
          </Button>
          <Button @click="confirmShare" :disabled="!shareUserEmail.trim()">
            <Share2 class="mr-2 h-4 w-4" />
            Udostępnij
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
