<script setup lang="ts">
import { computed, ref } from 'vue'

const maxItemLabelLength = 50
const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

const items = ref([
  { label: 'Travel documents', packed: false },
  { label: 'Phone charger', packed: false },
  { label: 'Medication', packed: false },
  { label: 'Clothes', packed: false }
])
const newItemLabel = ref('')
const newItemInput = ref<HTMLInputElement | null>(null)
const duplicateSubmitted = ref(false)

const packedCount = computed(() => items.value.filter(item => item.packed).length)
const itemLabelLength = computed(() => Array.from(graphemeSegmenter.segment(newItemLabel.value)).length)
const duplicateError = computed(() => duplicateSubmitted.value && hasDuplicateLabel(newItemLabel.value))

function hasDuplicateLabel(label: string) {
  const normalizedLabel = label.trim().toLowerCase()
  return items.value.some(item => item.label.toLowerCase() === normalizedLabel)
}

function addItem() {
  const label = newItemLabel.value.trim()
  if (!label) return
  if (hasDuplicateLabel(label)) {
    duplicateSubmitted.value = true
    return
  }

  duplicateSubmitted.value = false
  items.value.push({ label, packed: false })
  newItemLabel.value = ''
  newItemInput.value?.focus()
}

function updateNewItemLabel(event: Event) {
  if (!(event.target instanceof HTMLInputElement)) return

  newItemLabel.value = Array.from(
    graphemeSegmenter.segment(event.target.value),
    ({ segment }) => segment
  ).slice(0, maxItemLabelLength).join('')
}
</script>

<template>
  <section
    aria-labelledby="checklist-heading"
    class="
      rounded-md border border-mist bg-white p-6
      shadow-[0_12px_32px_-16px_rgb(55_9_32/0.45)]
      sm:p-8
    "
  >
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2
        id="checklist-heading"
        class="text-xl font-bold"
      >
        Your essentials
      </h2>
      <p
        aria-live="polite"
        class="text-sm font-semibold text-primary"
      >
        {{ packedCount }} of {{ items.length }} packed
      </p>
    </div>
    <progress
      class="mt-4 h-2.5 w-full accent-primary"
      :value="packedCount"
      :max="items.length"
      aria-label="Packing progress"
    />
    <ul class="mt-6 divide-y divide-mist">
      <li
        v-for="item in items"
        :key="item.label"
      >
        <label
          class="
            -mx-2 flex cursor-pointer items-center gap-3 rounded-sm px-2 py-4
            hover:bg-magenta-50
          "
        >
          <input
            v-model="item.packed"
            type="checkbox"
            class="
              size-5 accent-primary
              focus-visible:focus-ring-ew
            "
          >
          <span>{{ item.label }}</span>
        </label>
      </li>
    </ul>
    <form
      class="mt-6 flex flex-wrap items-end gap-3"
      @submit.prevent="addItem"
    >
      <div class="flex flex-1 flex-col gap-2">
        <label
          for="personal-item"
          class="text-sm font-semibold"
        >
          Personal item
        </label>
        <input
          id="personal-item"
          ref="newItemInput"
          :value="newItemLabel"
          type="text"
          class="rounded-md border border-mist px-3 py-2 font-normal focus-visible:focus-ring-ew"
          @input="updateNewItemLabel"
        >
        <p
          aria-live="polite"
          class="text-xs text-stone-600"
        >
          {{ itemLabelLength }}/{{ maxItemLabelLength }}
        </p>
      </div>
      <button
        type="submit"
        :disabled="!newItemLabel.trim()"
        class="rounded-md bg-primary px-4 py-2 font-semibold text-white focus-visible:focus-ring-ew disabled:cursor-not-allowed disabled:opacity-50"
      >
        Add
      </button>
      <p
        v-if="duplicateError"
        aria-live="polite"
        class="w-full text-sm text-red-700"
      >
        This item is already on your checklist.
      </p>
    </form>
  </section>
</template>
