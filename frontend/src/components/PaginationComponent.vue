<script setup lang="ts">
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

interface Props {
  total: number
  itemsPerPage?: number
  defaultPage?: number
}

const props = withDefaults(defineProps<Props>(), {
  itemsPerPage: 10,
  defaultPage: 1,
})
</script>
<template>
  <Pagination
      v-slot="{ page }"
      :total="props.total"
      :items-per-page="props.itemsPerPage"
      :default-page="props.defaultPage"
  >
    <PaginationContent v-slot="{ items }">
      <PaginationPrevious />
      <template v-for="(item, index) in items" :key="index">
        <PaginationItem
            v-if="item.type === 'page'"
            :value="item.value"
            :is-active="item.value === page"
            class="w-8 h-8 flex items-center justify-center cursor-pointer"
        >
          {{ item.value }}
        </PaginationItem>

        <PaginationEllipsis
            v-else
            :index="index"
            class="w-8 h-8 flex items-center justify-center"
        />
      </template>

      <PaginationNext />

    </PaginationContent>
  </Pagination>
</template>
