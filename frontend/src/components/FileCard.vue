<script setup lang="ts">
import { computed } from 'vue'
import { MoreVertical, Download, Trash2, Share2, Fullscreen } from 'lucide-vue-next'
import {Card, CardHeader, CardTitle, CardDescription} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const props = defineProps<{
  id: string
  name: string
  url: string
  ownerEmail: string
  isOwner: boolean
  selected?: boolean
}>()

const emit = defineEmits<{
  download: []
  delete: []
  share: []
  select: [selected: boolean]
  preview: [id: string, url: string, name: string]
}>()

const fileInfo = computed(() => {
  if (props.isOwner) {
    return 'Udostępnione przez Ciebie';
  } else {
    return `Udostępnione przez ${props.ownerEmail}`;
  }
});

const handlePreviewClick = () => {
  emit('preview', props.id, props.url, props.name)
}

const handleOptionClick = (action: 'download' | 'delete' | 'share') => {
  emit(action)
}

const handleCardClick = () => {
  if (props.isOwner) {
    emit('select', !props.selected)
  }
}
</script>

<template>
  <Card
      class="flex flex-col h-52 cursor-pointer transition-all duration-300 overflow-hidden group hover:shadow-xl pt-0 relative"
      :class="{ 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white': selected }"
  >
    <div 
        class="w-full h-28 bg-gray-100 overflow-hidden flex-shrink-0 relative cursor-pointer"
        @click.stop="handlePreviewClick"
    >
      <img
          :src="props.url"
          :alt="props.name"
          class="w-full h-full object-cover transition-transform duration-500"
      />

      <div
          class="absolute inset-0 bg-black/30 flex items-center justify-center
               opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
      >
        <div
            class="p-2 bg-white/80 backdrop-blur-sm rounded-full text-gray-800 hover:bg-white transition-colors duration-200 shadow-md"
            title="Podgląd (Fullscreen)"
        >
          <Fullscreen class="w-5 h-5"/>
        </div>
      </div>
    </div>

    <CardHeader 
        class="flex-shrink-0 p-3 pb-0"
        @click.stop="handleCardClick"
    >
      <div class="flex items-start justify-between gap-2 min-w-0">
        <div class="flex flex-col min-w-0 overflow-hidden">
          <CardTitle class="text-xs font-semibold truncate text-gray-800" :title="props.name">
            {{ props.name }}
          </CardTitle>
          <CardDescription class="text-xs text-gray-500 mt-0.5">
            {{ fileInfo }}
          </CardDescription>
        </div>

        <DropdownMenu @click.stop>
          <DropdownMenuTrigger
              class="flex-shrink-0 p-1 rounded-full text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
              as-child
              @click.stop
          >
            <MoreVertical class="w-8 h-8" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem v-if="isOwner" @click="handleOptionClick('share')">
              <Share2 class="mr-2 h-4 w-4" />
              <span>Udostępnij</span>
            </DropdownMenuItem>

            <DropdownMenuItem @click="handleOptionClick('download')">
              <Download class="mr-2 h-4 w-4" />
              <span>Pobierz</span>
            </DropdownMenuItem>

            <DropdownMenuItem
                v-if="isOwner"
                @click="handleOptionClick('delete')"
                class="text-red-600 focus:text-white focus:bg-red-600"
            >
              <Trash2 class="mr-2 h-4 w-4" />
              <span>Usuń</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </CardHeader>
  </Card>
</template>

<style scoped>
</style>
