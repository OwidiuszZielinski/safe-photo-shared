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
  name: string
  info: string
  url: string
  owner: string
}>()

const emit = defineEmits(['download', 'delete'])

const handleOptionClick = (action: string) => {
  emit(action as 'download' | 'delete')
}
</script>

<template>
  <Card class="flex flex-col w-64 h-64 cursor-pointer hover:shadow-lg transition-shadow">
    <CardHeader>
      <CardTitle>
        <div class="flex items-center justify-between">
          <span>{{ props.name }}</span>
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button variant="ghost" size="icon" class="h-6 w-6 shrink-0 opacity-70">
                <MoreVertical class="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem @click="handleOptionClick('download')">
                <Download class="mr-2 h-4 w-4" />
                <span>Pobierz</span>
              </DropdownMenuItem>
              <DropdownMenuItem @click="handleOptionClick('delete')" class="text-red-600 focus:text-red-600">
                <Trash2 class="mr-2 h-4 w-4" />
                <span>Usuń</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
    </CardTitle>
      <CardDescription class="truncate">{{ props.info }}</CardDescription>
    </CardHeader>

    <CardContent class="">
      <div class="w-full h-full overflow-hidden bg-muted rounded-md">
        <img :src="props.url" :alt="props.name" class="w-full h-full object-cover" />
      </div>
    </CardContent>
  </Card>
</template>

<style scoped>
</style>
