<script setup lang="ts">
import { computed } from 'vue';
import { Search, LogOut } from "lucide-vue-next";
import { Input } from "@/components/ui/input";

const props = defineProps<{
  searchQuery: string;
  userEmail: string;
}>();

const emit = defineEmits<{
  (e: 'update:searchQuery', value: string): void;
  (e: 'logout'): void;
}>();

const localSearchQuery = computed({
  get: () => props.searchQuery,
  set: (value) => emit('update:searchQuery', value),
});
</script>

<template>
  <div
      class="w-screen flex flex-col gap-4 py-4 px-8 sticky top-0 left-0 right-0 z-10 bg-white border-b border-gray-200 shadow-sm"
      style="margin-left: calc(-50vw + 50%); margin-right: calc(-50vw + 50%); width: 100vw; margin-top: -3.5rem; padding-top: 1.5rem;"
  >
    <div class="flex items-center justify-between gap-4">
      <div class="relative flex-1 max-w-xl">
        <Input
            v-model="localSearchQuery"
            id="search"
            type="text"
            placeholder="Szukaj na dysku"
            class="pl-10"
        />
        <span class="absolute start-0 inset-y-0 flex items-center justify-center px-2">
                    <Search class="size-6 text-muted-foreground" />
                </span>
      </div>

      <div class="flex gap-2 items-center">
        <span class="text-md font-semibold text-gray-600 mr-2 hidden sm:block">
            {{ props.userEmail }}
        </span>
        <div class="hover:bg-slate-100 p-2 rounded-full transition-all duration-300 text-red-600 cursor-pointer"
             @click="emit('logout')">
          <LogOut
              class="h-5 w-5"
          />
        </div>
      </div>
    </div>
  </div>
</template>
