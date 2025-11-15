<script setup lang="ts">
import { ref, defineProps, defineEmits } from 'vue';
import { X, Upload } from 'lucide-vue-next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const props = defineProps<{
  isVisible: boolean;
}>();

const emit = defineEmits(['confirm', 'cancel']);

const uploadFiles = ref<FileList | null>(null);

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  uploadFiles.value = target.files;
};

const handleUpload = () => {
  if (uploadFiles.value && uploadFiles.value.length > 0) {
    emit('confirm', uploadFiles.value);
    resetAndCancel();
  }
};

const resetAndCancel = () => {
  uploadFiles.value = null;
  const fileInput = document.getElementById('file-upload') as HTMLInputElement;
  if (fileInput) {
    fileInput.value = '';
  }
  emit('cancel');
};
</script>

<template>
  <div
      v-if="isVisible"
      class="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50"
      @click.self="resetAndCancel"
  >
    <Card class="w-full max-w-md mx-4">
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>Dodaj zdjęcia</CardTitle>
          <Button variant="ghost" size="icon" @click="resetAndCancel">
            <X class="h-4 w-4" />
          </Button>
        </div>
        <CardDescription>
          Wybierz zdjęcia, które chcesz dodać
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <div>
          <label for="file-upload" class="block text-sm font-medium mb-2">
            Wybierz pliki
          </label>
          <input
              id="file-upload"
              type="file"
              multiple
              accept="image/*"
              @change="handleFileSelect"
              class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p class="mt-2 text-xs text-gray-500">
            Możesz wybrać wiele plików jednocześnie
          </p>
        </div>

        <div v-if="uploadFiles && uploadFiles.length > 0" class="bg-gray-50 p-3 rounded-md">
          <p class="text-sm font-medium mb-2">Wybrane pliki:</p>
          <ul class="text-sm text-gray-600 space-y-1">
            <li v-for="(file, index) in Array.from(uploadFiles)" :key="index">
              • {{ file.name }} ({{ (file.size / 1024 / 1024).toFixed(2) }} MB)
            </li>
          </ul>
        </div>

        <div class="flex justify-end gap-2">
          <Button variant="outline" @click="resetAndCancel">
            Anuluj
          </Button>
          <Button @click="handleUpload" :disabled="!uploadFiles || uploadFiles.length === 0">
            <Upload class="mr-2 h-4 w-4" />
            Dodaj
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
