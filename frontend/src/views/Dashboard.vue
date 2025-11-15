<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {Search, Upload, X, Share2, ImageIcon, CheckSquare} from "lucide-vue-next"
import { Input } from "@/components/ui/input"
import { LogOut } from "lucide-vue-next"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import FileCard from "@/components/FileCard.vue";
import {getUserEmail, keycloak} from "@/utils/keycloak";
import ConfirmDialog from "@/components/dialogs/ConfirmDialog.vue";
import ShareDialog from "@/components/dialogs/ShareDialog.vue";
import PaginationComponent from "@/components/PaginationComponent.vue";

interface File {
  id: number
  name: string
  info: string
  url: string
  owner: string
}

const files = ref<File[]>([
  {
    id: 1,
    name: 'test.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 2,
    name: 'test2.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 3,
    name: 'test3.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 4,
    name: 'test4.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 5,
    name: 'test5.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 6,
    name: 'test6.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 7,
    name: 'test7.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 8,
    name: 'test8.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 9,
    name: 'test9.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  },
  {
    id: 10,
    name: 'test10.jpg',
    info: 'Udostępnione przez test',
    url: 'https://images.unsplash.com/photo-1761839257469-96c78a7c2dd3?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    owner: 'test'
  }
])

const shared = ref<File[]>([
  {
    id: 1,
    name: 'test.jpg',
    info: 'Udostępnione przez test',
    url: 'https://preview.redd.it/what-are-the-chances-for-deadpool-and-wolverine-to-appear-v0-09txttxau9fe1.png?width=640&crop=smart&auto=webp&s=579a83fe36d98d4fd6d044415546d4012b94c257',
    owner: 'test'
  }
])

const sharedForUser = ref<File[]>([
  {
    id: 1,
    name: 'test.jpg',
    info: 'Udostępnione przez test',
    url: 'https://preview.redd.it/what-are-the-chances-for-deadpool-and-wolverine-to-appear-v0-09txttxau9fe1.png?width=640&crop=smart&auto=webp&s=579a83fe36d98d4fd6d044415546d4012b94c257',
    owner: 'test'
  }
])

const selectedFiles = ref<Set<number>>(new Set())
const showUploadDialog = ref(false)
const showLogoutConfirmationDialog = ref(false)
const showDeleteConfirmationDialog = ref(false)
const showShareDialog = ref(false)
const uploadFiles = ref<FileList | null>(null)
const searchQuery = ref('')
const debouncedSearch = ref('')
const shareUserEmail = ref('')

let debounceTimer: number | null = null

watch(searchQuery, (value) => {
  if (debounceTimer) clearTimeout(debounceTimer)

  debounceTimer = window.setTimeout(() => {
    debouncedSearch.value = value
  }, 300)
})

const selectedCount = computed(() => selectedFiles.value.size)
const hasSelection = computed(() => selectedCount.value > 0)

const filteredFiles = computed(() => {
  if (!debouncedSearch.value) return files.value
  const query = debouncedSearch.value.toLowerCase()
  return files.value.filter(file => 
    file.name.toLowerCase().includes(query)
  )
})

const filteredShared = computed(() => {
  if (!debouncedSearch.value) return shared.value
  const query = debouncedSearch.value.toLowerCase()
  return shared.value.filter(file => 
    file.name.toLowerCase().includes(query)
  )
})

const filteredSharedForUser = computed(() => {
  if (!debouncedSearch.value) return sharedForUser.value
  const query = debouncedSearch.value.toLowerCase()
  return sharedForUser.value.filter(file => 
    file.name.toLowerCase().includes(query)
  )
})

const toggleFileSelection = (fileId: number, selected: boolean) => {
  if (selected) {
    selectedFiles.value.add(fileId)
  } else {
    selectedFiles.value.delete(fileId)
  }
}

const selectAll = () => {
  if (selectedFiles.value.size === filteredFiles.value.length) {
    selectedFiles.value.clear()
  } else {
    filteredFiles.value.forEach(file => selectedFiles.value.add(file.id))
  }
}

const allSelected = computed(() => {
  return filteredFiles.value.length > 0 && selectedFiles.value.size === filteredFiles.value.length
})

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  uploadFiles.value = target.files
}

const handleUpload = () => {
  if (!uploadFiles.value || uploadFiles.value.length === 0) return

  const newFiles: File[] = []
  for (let i = 0; i < uploadFiles.value.length; i++) {
    const file = uploadFiles.value[i]
    if (file.type.startsWith('image/')) {
      const fileUrl = URL.createObjectURL(file)
      const newFile: File = {
        id: Math.max(...files.value.map(f => f.id), 0) + i + 1,
        name: file.name,
        info: 'Udostępnione przez Ciebie',
        url: fileUrl,
        owner: 'you'
      }
      newFiles.push(newFile)
    }
  }

  files.value.push(...newFiles)
  showUploadDialog.value = false
  uploadFiles.value = null

  const fileInput = document.getElementById('file-upload') as HTMLInputElement
  if (fileInput) {
    fileInput.value = ''
  }
}

const handleShareSelected = () => {
  if (selectedFiles.value.size === 0) return
  showShareDialog.value = true
}

const confirmShare = () => {
  if (!shareUserEmail.value.trim()) {
    // TODO: Show error message
    return
  }
  
  const selectedFileIds = Array.from(selectedFiles.value)
  const selectedFileObjects = files.value.filter(f => selectedFileIds.includes(f.id))
  
  // TODO: Implement actual sharing logic (API call, etc.)
  console.log('Udostępnianie plików:', selectedFileObjects.map(f => f.name))
  console.log('Email użytkownika:', shareUserEmail.value)
  
  selectedFileObjects.forEach(file => {
    file.info = `Udostępnione dla ${shareUserEmail.value}`
  })
  
  selectedFiles.value.clear()
  shareUserEmail.value = ''
  showShareDialog.value = false
}

const cancelShare = () => {
  shareUserEmail.value = ''
  showShareDialog.value = false
}

const downloadFile = async (fileItem: File) => {
  try {
    // Pobierz obraz jako blob
    const response = await fetch(fileItem.url)
    const blob = await response.blob()
    
    // Utwórz URL dla blob
    const blobUrl = window.URL.createObjectURL(blob)
    
    // Utwórz element <a> do pobrania
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = fileItem.name
    document.body.appendChild(link)
    link.click()
    
    // Usuń element i zwolnij URL
    document.body.removeChild(link)
    window.URL.revokeObjectURL(blobUrl)
  } catch (error) {
    console.error('Błąd podczas pobierania pliku:', error)
    // Fallback - otwórz w nowej karcie
    window.open(fileItem.url, '_blank')
  }
}

const handleAction = (fileId: number, action: string) => {
  const file = files.value.find(f => f.id === fileId)
  if (!file) return

  switch (action) {
    case 'download':
      downloadFile(file)
      break
    case 'delete':
      files.value = files.value.filter(f => f.id !== fileId)
      selectedFiles.value.delete(fileId)
      break
    default:
      break
  }
}

const handleDeleteSelected = () => {
  if (selectedFiles.value.size === 0) return
  
  files.value = files.value.filter(f => !selectedFiles.value.has(f.id))
  selectedFiles.value.clear()
}

</script>

<template>
  <div class="w-full">
    <div class="w-screen flex flex-col gap-4 py-6 px-8 sticky top-0 left-0 right-0 z-10 bg-white border-b border-gray-200 shadow-sm" style="margin-left: calc(-50vw + 50%); margin-right: calc(-50vw + 50%); width: 100vw; margin-top: -3.5rem; padding-top: 1.5rem;">
      <div class="flex items-center justify-between gap-4">
        <div class="relative flex-1 max-w-xl">
          <Input 
            v-model="searchQuery"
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
  <span class="text-sm font-semibold text-gray-600 mr-2 hidden sm:block">
    {{ getUserEmail() }}
  </span>
        <LogOut class="h-4 w-4 text-red-600" @click="showLogoutConfirmationDialog = true"/>
        </div>
      </div>

      <div v-if="hasSelection" class="flex items-center justify-between bg-blue-50 p-4 rounded-lg border border-blue-200">
        <div class="flex items-center gap-4">
          <span class="text-sm font-medium text-gray-700">
            Wybrano: {{ selectedCount }} {{ selectedCount === 1 ? 'zdjęcie' : 'zdjęć' }}
          </span>
          <Button
              variant="ghost"
              size="sm"
              @click="selectAll"
          >
            <CheckSquare class="mr-2 h-4 w-4" />
            Odznacz wszystkie
          </Button>
        </div>

        <div class="flex gap-2">
          <Button 
            variant="destructive" 
            size="sm"
            @click="showDeleteConfirmationDialog = true"
          >
            <X class="mr-2 h-4 w-4" />
            Usuń wybrane
          </Button>
          <Button 
            size="sm"
            @click="handleShareSelected"
          >
            <Share2 class="mr-2 h-4 w-4" />
            Udostępnij
          </Button>
        </div>
      </div>

      <div v-else class="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div class="flex items-center justify-between">
          <div v-if="uploadFiles && uploadFiles.length > 0" class="bg-gray-50 p-3 rounded-md">
            <p class="text-sm font-medium mb-2">Wybrane pliki:</p>
            <ul class="text-sm text-gray-600 space-y-1">
              <li v-for="(file, index) in Array.from(uploadFiles)" :key="index">
                • {{ file.name }} ({{ (file.size / 1024 / 1024).toFixed(2) }} MB)
              </li>
            </ul>
          </div>
          <div v-else class="flex items-center gap-3">
            <ImageIcon class="h-5 w-5 text-gray-400" />
            <p class="text-sm text-gray-600">
              Zaznacz zdjęcia do udostępnienia
            </p>
            <Button
                variant="outline"
                size="sm"
                @click="selectAll"
            >
              <CheckSquare class="mr-2 h-4 w-4" />
              Zaznacz wszystkie
            </Button>
          </div>
          <div class="flex gap-2">
            <Button
                size="sm"
                @click="showUploadDialog = true"
            >
              <Upload class="mr-2 h-4 w-4" />
              Dodaj zdjęcia
            </Button>
        </div>
        </div>
      </div>
    </div>


    <div class="p-6 mt-4">
      <Separator class="my-4" />
      <div class="flex">
        <h2 class="text-xl font-semibold mb-4">Zdjęcia</h2>
        <div class="ml-auto">
          <PaginationComponent
              v-model="page"
              :total="120"
              :items-per-page="10"
          />
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        <FileCard
            v-for="file in filteredFiles"
            :key="file.id"
            :id="file.id"
            :name="file.name"
            :info="file.info"
            :url="file.url"
            :owner="file.owner"
            :selected="selectedFiles.has(file.id)"
            @select="(selected) => toggleFileSelection(file.id, selected)"
            @download="handleAction(file.id, 'download')"
            @delete="handleAction(file.id, 'delete')"
        />
      </div>
      <div v-if="filteredFiles.length === 0" class="text-center py-12 text-gray-500">
        <p>Brak plików do wyświetlenia</p>
      </div>

      <Separator class="my-4" />
      <h2 class="text-xl font-semibold mb-4">Udostępione przez Ciebie</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
        <FileCard
            v-for="file in filteredShared"
            :key="file.id"
            :id="file.id"
            :name="file.name"
            :info="file.info"
            :url="file.url"
            :owner="file.owner"
            :selected="selectedFiles.has(file.id)"
            @select="(selected) => toggleFileSelection(file.id, selected)"
            @download="handleAction(file.id, 'download')"
            @delete="handleAction(file.id, 'delete')"
        />
      </div>

      <Separator class="my-4" />
      <h2 class="text-xl font-semibold mb-4">Udostępione dla Ciebie</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
        <FileCard
            v-for="file in filteredSharedForUser"
            :key="file.id"
            :id="file.id"
            :name="file.name"
            :info="file.info"
            :url="file.url"
            :owner="file.owner"
            :selected="selectedFiles.has(file.id)"
            @select="(selected) => toggleFileSelection(file.id, selected)"
            @download="handleAction(file.id, 'download')"
            @delete="handleAction(file.id, 'delete')"
        />
      </div>
    </div>

    <div
      v-if="showUploadDialog"
      class="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50"
      @click.self="showUploadDialog = false"
    >
      <Card class="w-full max-w-md mx-4">
        <CardHeader>
          <div class="flex items-center justify-between">
            <CardTitle>Dodaj zdjęcia</CardTitle>
            <Button variant="ghost" size="icon" @click="showUploadDialog = false">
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

          <div class="flex justify-end gap-2">
            <Button variant="outline" @click="showUploadDialog = false">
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

    <ShareDialog
        :is-visible="showShareDialog"
        :selected-count="selectedCount"
        @confirm="handleShareConfirm"
        @cancel="showShareDialog = false"
    />

    <ConfirmDialog
        :is-visible="showLogoutConfirmationDialog"
        :title="'Potwierdź wylogowanie'"
        :description="'Czy na pewno chcesz się wylogować?'"
        :confirm-text="'Wyloguj się'"
        @confirm="keycloak.logout()"
        @cancel="showLogoutConfirmationDialog = false"
    />

    <ConfirmDialog
        :is-visible="showDeleteConfirmationDialog"
        :title="'Potwierdź usunięcie zdjęć'"
        :description="`Czy na pewno chcesz usunąć wybrane ${selectedCount} plików?`"
        :confirm-text="'Usuń'"
        @confirm="handleDeleteSelected();showDeleteConfirmationDialog = false"
        @cancel="showDeleteConfirmationDialog = false"
    />
  </div>
</template>

<style>
</style>
