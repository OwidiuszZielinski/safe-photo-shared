<script setup lang="ts">
import FileCard from "@/components/FileCard.vue";
import type { MediaQueryResponseDto } from "@/api/client.schemas";
import { Loader2 } from "lucide-vue-next";

const props = defineProps<{
  files: MediaQueryResponseDto[];
  selectedFileIds: Set<string>;
  title: string;
  isLoading: boolean;
}>();

const emit = defineEmits<{
  (e: 'select', id: string, selected: boolean): void;
  (e: 'download', id: string): void;
  (e: 'delete', id: string): void;
  (e: 'share', id: string): void;
  (e: 'preview', id: string, url: string, name: string): void;
}>();

const handleCardAction = (id: string, action: 'download' | 'delete' | 'share') => {
  emit(action, id);
};

const handlePreviewAction = (id: string, url: string, name: string) => {
  emit('preview', id, url, name);
};

const toggleSelection = (id: string, selected: boolean) => {
  emit('select', id, selected);
};
</script>

<template>
  <div class="mt-5 md:mt-0">
    <h2 class="text-xl font-semibold mb-4">{{ props.title }}</h2>

    <div v-if="isLoading" class="flex flex-col items-center justify-center py-12 text-gray-500">
      <Loader2 class="w-8 h-8 animate-spin text-blue-500 mb-3" />
      <p>Ładowanie {{ props.title.toLowerCase() }}...</p>
    </div>

    <div
        v-else-if="props.files.length > 0"
        class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
    >
      <FileCard
          v-for="file in props.files"
          :key="file.id"
          :id="file.id"
          :name="typeof file.title === 'string' ? file.title : file.file.fileName"
          :url="file.file.presignedUrl"
          :owner-email="file.ownerEmail"
          :is-owner="file.isOwner"
          :selected="props.selectedFileIds.has(file.id)"

          @select="(selected) => toggleSelection(file.id, selected)"
          @download="handleCardAction(file.id, 'download')"
          @delete="handleCardAction(file.id, 'delete')"
          @share="handleCardAction(file.id, 'share')"
          @preview="(...args) => handlePreviewAction(...args)"
      />
    </div>

    <div v-else class="text-center py-12 text-gray-500">
      <p>Brak plików do wyświetlenia w sekcji {{ props.title.toLowerCase() }}.</p>
    </div>
  </div>
</template>
