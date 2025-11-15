<script setup lang="ts">
import { computed } from 'vue';
import { CheckSquare, X, Share2 } from "lucide-vue-next";
import { Button } from "@/components/ui/button";

const props = defineProps<{
  isVisible: boolean;
  selectedCount: number;
}>();

const emit = defineEmits<{
  (e: 'selectAll'): void;
  (e: 'openDeleteDialog'): void;
  (e: 'openShareDialog'): void;
}>();

const selectedCountText = computed(() =>
    props.selectedCount === 1 ? 'zdjęcie' : 'zdjęć'
);
</script>

<template>
  <Transition name="slide-down">
    <div
        v-if="isVisible"
        key="selection-bar"
        class="fixed w-full h-auto z-40 top-[78px] bg-white shadow-lg border-b border-gray-200"
    >
      <div class="mx-auto max-w-7xl px-4 md:px-6 py-3">

        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 h-full">

          <div class="flex items-center gap-4 flex-shrink-0">
              <span class="text-base text-gray-800 whitespace-nowrap">
                  Wybrano: {{ props.selectedCount }} {{ selectedCountText }}
              </span>
            <Button
                variant="ghost"
                size="sm"
                class="text-slate-700 hover:bg-blue-50"
                @click="emit('selectAll')"
            >
              <CheckSquare class="mr-2 h-4 w-4" />
              Odznacz wszystkie
            </Button>
          </div>

          <div class="flex gap-2 w-full md:w-auto md:flex-grow-0">
            <Button
                variant="destructive"
                size="sm"
                class="flex-1 md:flex-initial"
                @click="emit('openDeleteDialog')"
            >
              <X class="mr-2 h-4 w-4" />
              <span class="whitespace-nowrap">Usuń wybrane</span>
            </Button>
            <Button
                size="sm"
                class="flex-1 md:flex-initial"
                @click="emit('openShareDialog')"
            >
              <Share2 class="mr-2 h-4 w-4" />
              Udostępnij
            </Button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
