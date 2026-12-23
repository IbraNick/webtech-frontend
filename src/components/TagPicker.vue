<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Tag } from '../types'

const props = defineProps<{
  noteTitle: string
  tags: Tag[]
  selectedIds: number[]
  saving: boolean
}>()

const emit = defineEmits<{
  toggle: [tagId: number]
  create: [name: string, color: string]
}>()

/** Farbvorschläge für neue Tags, damit sie sich ohne Zutun unterscheiden */
const suggestedColors = [
  '#2563eb',
  '#16a34a',
  '#dc2626',
  '#9333ea',
  '#ea580c',
  '#0891b2',
]

const root = ref<HTMLElement | null>(null)
const button = ref<HTMLButtonElement | null>(null)
const search = ref<HTMLInputElement | null>(null)
const open = ref(false)
const query = ref('')
const color = ref('')

const name = computed(() => query.value.trim())
const matches = computed(() =>
  props.tags.filter((tag) =>
    tag.name.toLowerCase().includes(name.value.toLowerCase()),
  ),
)
const canCreate = computed(
  () =>
    name.value !== '' &&
    !props.tags.some(
      (tag) => tag.name.toLowerCase() === name.value.toLowerCase(),
    ),
)

function resetInput() {
  query.value = ''
  color.value = suggestedColors[props.tags.length % suggestedColors.length]!
}

async function toggleMenu() {
  open.value = !open.value

  if (open.value) {
    resetInput()
    await nextTick()
    search.value?.focus()
  }
}

function closeWithEscape() {
  open.value = false
  button.value?.focus()
}

function closeOnOutsideClick(event: Event) {
  if (!root.value?.contains(event.target as Node)) {
    open.value = false
  }
}

function selectTag(id: number) {
  if (props.saving) {
    return
  }

  emit('toggle', id)
  resetInput()
}

function createNewTag() {
  if (props.saving || !canCreate.value) {
    return
  }

  emit('create', name.value, color.value)
  resetInput()
}

function handleEnter() {
  const firstMatch = matches.value[0]

  if (name.value === '') {
    return
  }
  if (firstMatch) {
    selectTag(firstMatch.id)
  } else {
    createNewTag()
  }
}

onMounted(() => document.addEventListener('pointerdown', closeOnOutsideClick))
onBeforeUnmount(() =>
  document.removeEventListener('pointerdown', closeOnOutsideClick),
)
</script>

<template>
  <div ref="root" class="tag-picker" @keydown.esc="closeWithEscape">
    <button
      ref="button"
      type="button"
      class="hashtag-button"
      :aria-label="`Tags für „${props.noteTitle}“`"
      :aria-expanded="open"
      title="Tags"
      @click="toggleMenu"
    >
      <span aria-hidden="true">#</span>
    </button>

    <div v-if="open" class="picker-menu">
      <form @submit.prevent="handleEnter">
        <input
          ref="search"
          v-model="query"
          class="picker-search"
          maxlength="30"
          placeholder="Tag suchen oder anlegen"
          aria-label="Tag suchen oder anlegen"
        />
      </form>

      <p v-if="props.tags.length === 0 && !canCreate" class="picker-hint">
        Noch keine Tags. Tippe einen Namen ein.
      </p>

      <div v-if="matches.length > 0" class="picker-list">
        <button
          v-for="tag in matches"
          :key="tag.id"
          type="button"
          class="picker-option"
          :data-assign-tag="tag.id"
          :aria-pressed="props.selectedIds.includes(tag.id)"
          :disabled="props.saving"
          @click="selectTag(tag.id)"
        >
          <span class="picker-dot" :style="{ background: tag.color }"></span>
          <span class="picker-name">{{ tag.name }}</span>
          <span v-if="props.selectedIds.includes(tag.id)" aria-hidden="true">
            ✓
          </span>
        </button>
      </div>

      <div v-if="canCreate" class="picker-create">
        <input
          v-model="color"
          type="color"
          class="picker-color"
          aria-label="Farbe des neuen Tags"
        />
        <button
          type="button"
          class="picker-option create-option"
          :disabled="props.saving"
          @click="createNewTag"
        >
          <span class="picker-name">„{{ name }}“ anlegen</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hashtag-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 22px;
  cursor: pointer;
}

.hashtag-button:hover,
.hashtag-button:focus-visible,
.hashtag-button[aria-expanded='true'] {
  color: #e0a800;
}

.picker-menu {
  position: absolute;
  z-index: 10;
  top: 48px;
  right: 0;
  box-sizing: border-box;
  width: 260px;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  box-shadow: 0 8px 24px rgb(0 0 0 / 18%);
  font-size: 0.85em;
}

.picker-search {
  box-sizing: border-box;
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text-h);
  font: inherit;
}

.picker-hint {
  margin: 8px 4px 4px;
}

.picker-list {
  max-height: 200px;
  margin-top: 6px;
  overflow-y: auto;
}

.picker-option {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 36px;
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-h);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.picker-option:hover,
.picker-option:focus-visible {
  background: rgb(251 191 36 / 18%);
}

.picker-dot {
  flex: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.picker-name {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.picker-create {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
}

.picker-color {
  flex: none;
  box-sizing: border-box;
  width: 36px;
  height: 32px;
  padding: 3px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  cursor: pointer;
}

@media (max-width: 480px) {
  .hashtag-button {
    width: 36px;
  }
}
</style>
