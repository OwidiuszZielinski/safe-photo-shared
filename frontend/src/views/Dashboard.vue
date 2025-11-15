<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { getUserEmail, keycloak } from "@/utils/keycloak";
import ConfirmDialog from "@/components/dialogs/ConfirmDialog.vue";
import ShareDialog from "@/components/dialogs/ShareDialog.vue";
import type { MediaQueryResponseDto, MediaLibraryControllerUploadMultipleBody } from "@/api/client.schemas";
import { getMediaLibrary } from "@/api/media-library.ts";
import { getMediaQuery } from "@/api/media-query.ts";
import UploadFAB from "@/components/UploadFAB.vue";
import DashboardHeader from "@/components/DashboardHeader.vue";
import FileSelectionBar from "@/components/FileSelectionBar.vue";
import MediaGrid from "@/components/MediaGrid.vue";
import UploadDialog from "@/components/dialogs/UploadDialog.vue";
import PhotoPreviewDialog from "@/components/dialogs/PhotoPreviewDialog.vue";
import {toast} from "vue-sonner";
import {Separator} from "@/components/ui/separator";

const myImages = ref<MediaQueryResponseDto[]>([]);
const imagesSharedWithMe = ref<MediaQueryResponseDto[]>([]);
const imagesSharedByMe = ref<MediaQueryResponseDto[]>([]);

const isMyImagesLoading = ref(false);
const isImagesSharedWithMeLoading = ref(false);
const isImagesSharedByMeLoading = ref(false);

interface File {
  id: string
  name: string
  info: string
  url: string
  owner: string
}

interface PreviewFileItem {
  id: string;
  url: string;
  name: string;
}

const { mediaLibraryControllerUploadMultiple,
        mediaLibraryControllerDeleteMediaItem,
        mediaLibraryControllerShareMediaItem} = getMediaLibrary();
const { mediaQueryControllerGetMyMedia,
        mediaQueryControllerGetSharedWithMe,
        mediaQueryControllerGetSharedByMe} = getMediaQuery();

const selectedFiles = ref<Set<string>>(new Set())
const uploadFiles = ref<FileList | null>(null)
const searchQuery = ref('')
const debouncedSearch = ref('')
let debounceTimer: number | null = null

const showLogoutConfirmationDialog = ref(false);
const showDeleteConfirmationDialog = ref(false);
const showUploadDialog = ref(false);
const showShareDialog = ref(false);
const showPreviewDialog = ref(false);

const previewItem = ref<PreviewFileItem | null>(null);
const hasSelection = computed(() => selectedFiles.value.size > 0);
const selectedCount = computed(() => selectedFiles.value.size);

const contentPaddingTop = computed(() => hasSelection.value ? 'pt-[150px]' : 'pt-[90px]');

const filterImages = (images: MediaQueryResponseDto[]) => {
  if (!debouncedSearch.value.trim()) {
    return images;
  }

  const searchLower = debouncedSearch.value.toLowerCase().trim();
  return images.filter(img => {
    const title = String(img.title || "").toLowerCase();
    const ownerEmail = String(img.ownerEmail || "").toLowerCase();

    return title.includes(searchLower) || ownerEmail.includes(searchLower);
  });
};

const filteredMyImages = computed(() => filterImages(myImages.value));
const filteredImagesSharedWithMe = computed(() => filterImages(imagesSharedWithMe.value));
const filteredImagesSharedByMe = computed(() => filterImages(imagesSharedByMe.value));

const toggleFileSelection = (id: string, selected: boolean) => {
  if (selected) {
    selectedFiles.value.add(id);
  } else {
    selectedFiles.value.delete(id);
  }
};

const selectAll = () => {
  if (hasSelection.value) {
    selectedFiles.value.clear();
  } else {
    filteredMyImages.value.forEach(img => selectedFiles.value.add(img.id));
    filteredImagesSharedWithMe.value.forEach(img => selectedFiles.value.add(img.id));
    filteredImagesSharedByMe.value.forEach(img => selectedFiles.value.add(img.id));
  }
};

watch(searchQuery, (value) => {
  if (debounceTimer) clearTimeout(debounceTimer)

  debounceTimer = window.setTimeout(() => {
    debouncedSearch.value = value
  }, 300)
})

const fetchMyMediaItems = async () => {
  isMyImagesLoading.value = true;
  try {
    myImages.value = await mediaQueryControllerGetMyMedia();
  } catch (error) {
    console.error('Failed to fetch media:', error);
  } finally {
    isMyImagesLoading.value = false;
  }
};

const fetchMediaItemsSharedWithMe = async () => {
  isImagesSharedWithMeLoading.value = true;
  try {
    imagesSharedWithMe.value = await mediaQueryControllerGetSharedWithMe();
  } catch (error) {
    console.error('Failed to fetch media:', error);
  } finally {
    isImagesSharedWithMeLoading.value = false;
  }
};

const fetchMediaItemsSharedByMe = async () => {
  isImagesSharedByMeLoading.value = true;
  try {
    imagesSharedByMe.value = await mediaQueryControllerGetSharedByMe();
  } catch (error) {
    console.error('Failed to fetch media:', error);
  } finally {
    isImagesSharedByMeLoading.value = false;
  }
};

onMounted(() => {
  fetchMyMediaItems();
  fetchMediaItemsSharedWithMe();
  fetchMediaItemsSharedByMe();
});

const handleUpload = async () => {
  if (!uploadFiles.value || uploadFiles.value.length === 0) return

  try {
    const filesArray = Array.from(uploadFiles.value) as Blob[]
    const requestBody: MediaLibraryControllerUploadMultipleBody = {
      files: filesArray,
    }

    await mediaLibraryControllerUploadMultiple(requestBody)

    toast.success("Zapisano")
    showUploadDialog.value = false
    uploadFiles.value = null
    await fetchMyMediaItems();

    const fileInput = document.getElementById('file-upload') as HTMLInputElement
    if (fileInput) {
      fileInput.value = ''
    }

  } catch (error) {
    console.error('Upload failed:', error)
  }
}

const deleteMediaItem = async (id: string) => {
  try {
    await mediaLibraryControllerDeleteMediaItem(id);
    myImages.value = myImages.value.filter(f => f.id !== id);
    imagesSharedWithMe.value = imagesSharedWithMe.value.filter(f => f.id !== id);
    imagesSharedByMe.value = imagesSharedByMe.value.filter(f => f.id !== id);
    selectedFiles.value.delete(id);
    toast.success("Usunięto")
  } catch (error) {
    console.error(`Failed to delete media item ${id}:`, error);
  }
}

const downloadFile = async (fileItem: File) => {
  try {
    const response = await fetch(fileItem.url)
    const blob = await response.blob()
    const blobUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = fileItem.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(blobUrl)
    toast.success("Pobrano")
  } catch (error) {
    console.error('Błąd podczas pobierania pliku:', error)
    window.open(fileItem.url, '_blank')
  }
}

const findImageById = (id: string): MediaQueryResponseDto | undefined => {
  return myImages.value.find(f => f.id === id) ||
         imagesSharedWithMe.value.find(f => f.id === id) ||
         imagesSharedByMe.value.find(f => f.id === id);
};

const handleGridAction = (id: string, action: 'download' | 'delete' | 'share') => {
  switch (action) {
    case 'download':
      const fileToDownload = findImageById(id);
      if (fileToDownload) {
        const file: File = {
          id: fileToDownload.id,
          name: typeof fileToDownload.title === 'string' ? fileToDownload.title : fileToDownload.file.fileName,
          info: '',
          url: fileToDownload.file.presignedUrl,
          owner: fileToDownload.ownerEmail
        };
        downloadFile(file);
      }
      break;
    case 'delete':
      handleAction(id, 'delete');
      break;
    case 'share':
      selectedFiles.value.clear();
      selectedFiles.value.add(id);
      handleShareSelected();
      break;
  }
}

const handlePreviewSelected = (id: string, url: string, name: string) => {
  previewItem.value = {
    id: id,
    url: url,
    name: name
  };
  showPreviewDialog.value = true;
};

const handlePreviewDownload = () => {
  if (!previewItem.value) return;
  
  const fileToDownload = findImageById(previewItem.value.id);
  if (fileToDownload) {
    const file: File = {
      id: fileToDownload.id,
      name: typeof fileToDownload.title === 'string' ? fileToDownload.title : fileToDownload.file.fileName,
      info: '',
      url: fileToDownload.file.presignedUrl,
      owner: fileToDownload.ownerEmail
    };
    downloadFile(file);
  }
};

const handleAction = async (fileId: string, action: string) => {
  switch (action) {
    case 'download':
      const fileToDownload = findImageById(fileId)
      if (fileToDownload) {
        const file: File = {
          id: fileToDownload.id,
          name: typeof fileToDownload.title === 'string' ? fileToDownload.title : fileToDownload.file.fileName,
          info: '',
          url: fileToDownload.file.presignedUrl,
          owner: fileToDownload.ownerEmail
        };
        downloadFile(file);
      }
      break

    case 'delete':
      await deleteMediaItem(fileId);
      break

    default:
      break
  }
}

const shareMediaItem = async (id: string, targetUserEmail: string) => {
  try {
    const payload: ShareMediaItemRequestBody = {
      sharedWithUserEmail: targetUserEmail
    };

    await mediaLibraryControllerShareMediaItem(id, payload);

    toast.success(`Udostępniono plik ${id} dla ${targetUserEmail}`);
  } catch (error) {
    console.error(`Failed to share media item ${id}:`, error);
    toast.error(`Błąd udostępniania pliku: ${id}.`);
    throw error;
  }
};

const handleShareConfirm = async (targetUserEmail: string) => {
  if (!targetUserEmail || !targetUserEmail.trim()) {
    toast.error("Proszę podać adres email użytkownika.");
    return;
  }

  const idsToShare = Array.from(selectedFiles.value);

  if (idsToShare.length === 0) {
    toast.error("Nie wybrano plików do udostępnienia");
    showShareDialog.value = false;
    return;
  }
  const sharePromises = idsToShare.map(id => shareMediaItem(id, targetUserEmail));

  try {
    await Promise.all(sharePromises);
    toast.success(`Pomyślnie udostępniono ${idsToShare.length} plików.`);
    await fetchMediaItemsSharedByMe();

  } catch (error) {
  } finally {
    showShareDialog.value = false;
    selectedFiles.value.clear();
  }
};

const handleShareSelected = () => {
  showShareDialog.value = true;
};

const handleDeleteSelected = async () => {
  const idsToDelete = Array.from(selectedFiles.value);
  await Promise.all(idsToDelete.map(id => deleteMediaItem(id)));
  selectedFiles.value.clear();
};
</script>

<template>
  <div class="w-full">
    <DashboardHeader
        v-model:search-query="searchQuery"
        :user-email="getUserEmail()"
        @logout="showLogoutConfirmationDialog = true"
    />

    <FileSelectionBar
        :is-visible="hasSelection"
        :selected-count="selectedCount"
        @select-all="selectAll"
        @open-delete-dialog="showDeleteConfirmationDialog = true"
        @open-share-dialog="handleShareSelected"
    />

    <div class="flex flex-col gap-5" :class="['px-6 pb-6 transition-all duration-500', contentPaddingTop]">
      <MediaGrid
          :files="filteredMyImages"
          :selected-file-ids="selectedFiles"
          title="Moje zdjęcia"
          :is-loading="isMyImagesLoading"
          @select="toggleFileSelection"
          @download="handleGridAction($event, 'download')"
          @delete="handleGridAction($event, 'delete')"
          @share="handleGridAction($event, 'share')"
          @preview="handlePreviewSelected"
      />

      <Separator />

      <MediaGrid
          :files="filteredImagesSharedWithMe"
          :selected-file-ids="selectedFiles"
          title="Zdjęcia udostępnione dla mnie"
          :is-loading="isImagesSharedWithMeLoading"
          @select="toggleFileSelection"
          @download="handleGridAction($event, 'download')"
          @delete="handleGridAction($event, 'delete')"
          @share="handleGridAction($event, 'share')"
          @preview="handlePreviewSelected"
      />

      <Separator />

      <MediaGrid
          :files="filteredImagesSharedByMe"
          :selected-file-ids="selectedFiles"
          title="Zdjęcia udostępnione przeze mnie"
          :is-loading="isImagesSharedByMeLoading"
          @select="toggleFileSelection"
          @download="handleGridAction($event, 'download')"
          @delete="handleGridAction($event, 'delete')"
          @share="handleGridAction($event, 'share')"
          @preview="handlePreviewSelected"
      />
    </div>

    <UploadFAB @click="showUploadDialog = true" />

    <UploadDialog
        :is-visible="showUploadDialog"
        :upload-files="uploadFiles"
        @file-select="uploadFiles = $event"
        @upload="handleUpload"
        @close="showUploadDialog = false"
    />

    <ShareDialog
        :is-visible="showShareDialog"
        :selected-count="selectedCount"
        @confirm="handleShareConfirm"
        @cancel="showShareDialog = false"
    />

    <ConfirmDialog
        :is-visible="showLogoutConfirmationDialog"
        :title="'Potwierdzenie wylogowania'"
        :description="'Czy na pewno chcesz się wylogować?'"
        :confirm-text="'Wyloguj się'"
        @confirm="keycloak.logout()"
        @cancel="showLogoutConfirmationDialog = false"
    />

    <ConfirmDialog
        :is-visible="showDeleteConfirmationDialog"
        :title="'Potwierdzenie usunięcia zdjęć'"
        :description="`Czy na pewno chcesz usunąć wybrane ${selectedCount} plików?`"
        :confirm-text="'Usuń'"
        @confirm="handleDeleteSelected();showDeleteConfirmationDialog = false"
        @cancel="showDeleteConfirmationDialog = false"
    />

    <PhotoPreviewDialog
        :is-visible="showPreviewDialog"
        :photo-url="previewItem?.url || ''"
        :photo-title="previewItem?.name || 'Podgląd zdjęcia'"
        @close="showPreviewDialog = false; previewItem = null"
        @download="handlePreviewDownload"
    />
  </div>
</template>
