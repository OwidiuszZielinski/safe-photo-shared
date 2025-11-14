<script setup lang="ts">
import { Search } from "lucide-vue-next"
import { Input } from "@/components/ui/input"
import FileCard from "@/components/FileCard.vue";

//temporary
const files = [
  {
    id: 1,
    name: 'test.jpg',
    info: 'Udostępnione przez test test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
]

//temporary
const handleAction = (fileId: number, action: string) => {
  const file = files.find(f => f.id === fileId)
  if (!file) return

  switch (action) {
    case 'download':
      break
    case 'delete':
      break
    default:
      break
  }
}

</script>

<template>
  <div class="w-full">
    <div class="w-full flex justify-center py-6">
      <div class="relative w-full max-w-xl items-center">
        <Input id="search" type="text" placeholder="Szukaj na dysku" class="pl-10" />
        <span class="absolute start-0 inset-y-0 flex items-center justify-center px-2">
          <Search class="size-6 text-muted-foreground" />
        </span>
      </div>
    </div>

    <div class="p-8">
      <h2 class="text-xl font-semibold mb-4">Pliki</h2>

      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
        <FileCard
            v-for="file in files"
            :key="file.id"
            :name="file.name"
            :info="file.info"
            :url="file.url"
            :owner="file.owner"

            @download="handleAction(file.id, 'download')"
            @delete="handleAction(file.id, 'delete')"
        />
      </div>
    </div>
  </div>
</template>

<style>
</style>
