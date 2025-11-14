<script setup lang="ts">
import { MoreVertical, Download, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const props = defineProps<{
  id: number
  name: string
  info: string
  url: string
  owner: string
  selected?: boolean
}>()

const emit = defineEmits<{
  download: []
  delete: []
  select: [selected: boolean]
}>()

const handleOptionClick = (action: string) => {
  emit(action as 'download' | 'delete')
}

const handleCardClick = () => {
  emit('select', !props.selected)
}
</script>

<template>
  <Card
      class="flex flex-col w-64 h-72 cursor-pointer hover:shadow-lg transition-all relative overflow-hidden"
      :class="{ 'ring-2 ring-blue-500': selected }"
      @click="handleCardClick"
  >
    <CardHeader class="px-6 pb-2">
      <CardTitle>
        <div class="flex items-center justify-between gap-2 min-w-0">
          <span class="text-xs text-gray-600 truncate flex-1 min-w-0">{{ props.name }}</span>
          
          <DropdownMenu @click.stop>
            <DropdownMenuTrigger as-child @click.stop>
              <Button variant="ghost" size="icon" class="h-6 w-6 shrink-0 opacity-70 flex-shrink-0">
                <MoreVertical class="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem @click="handleOptionClick('download')">
                <Download class="mr-2 h-4 w-4" />
                <span>Pobierz</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                  @click="handleOptionClick('delete')"
                  class="text-red-600 focus:text-red-600"
              >
                <Trash2 class="mr-2 h-4 w-4" />
                <span>Usuń</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardTitle>
    </CardHeader>
    <CardContent class="pt-0 flex flex-col gap-3 flex-1 min-h-0">

      <div class="w-full h-40 bg-muted rounded-md overflow-hidden flex-shrink-0">
        <img
            :src="props.url"
            :alt="props.name"
            class="w-full h-full object-cover"
        />
      </div>

      <div class="text-xs text-gray-500 truncate px-1 flex-shrink-0">
        {{ props.info }}
      </div>

    </CardContent>

  </Card>
</template>

<style scoped>
</style>
