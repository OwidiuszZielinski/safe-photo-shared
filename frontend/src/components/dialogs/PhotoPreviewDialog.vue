<script setup lang="ts">
import { X, Download, Share2 } from 'lucide-vue-next';
import { Button } from "@/components/ui/button";

const props = defineProps<{
  isVisible: boolean;
  photoUrl: string;
  photoTitle: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'download'): void;
}>();

const handleCloseClick = () => {
  emit('close');
};

const handleDownloadClick = () => {
  emit('download');
};

</script>

<template>
  <Transition name="fade-scale-overlay">
    <div
        v-if="isVisible"
        class="fixed inset-0 bg-black/90 flex items-center justify-center z-[999] p-4"
        @click.self="handleCloseClick"
    >
      <Transition name="fade-scale-content">
        <div
            v-if="isVisible"
            class="relative flex flex-col overflow-hidden rounded-lg"
            @click.stop
        >

          <header class="flex-shrink-0 flex items-center justify-between p-4 bg-primary/80 backdrop-blur-sm">
            <h2 class="text-white text-lg font-semibold truncate">{{ photoTitle }}</h2>
            <div class="flex items-center space-x-2">
              <Button variant="ghost" size="icon" class="hover:bg-slate-700" @click="handleDownloadClick">
                <Download class="text-white h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" class="hover:bg-slate-700" @click="handleCloseClick">
                <X class="text-white h-6 w-6" />
              </Button>
            </div>
          </header>

          <div class="flex items-center justify-center bg-black" style="max-width: 90vw; max-height: 90vh;">
            <img
                :src="photoUrl"
                :alt="photoTitle"
                class="object-contain w-full h-full"
                @click.stop
            />
          </div>
        </div>
      </Transition>
    </div>
  </Transition>

</template>

<style>
.fade-scale-overlay-enter-active,
.fade-scale-overlay-leave-active {
  transition: opacity 0.3s ease-out;
}
.fade-scale-overlay-enter-from,
.fade-scale-overlay-leave-to {
  opacity: 0;
}

.fade-scale-content-enter-active,
.fade-scale-content-leave-active {
  transition: opacity 0.3s ease-out, transform 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55);
}
.fade-scale-content-enter-from,
.fade-scale-content-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
