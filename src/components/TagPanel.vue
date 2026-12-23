<script setup lang="ts">
import { ref } from 'vue'
import type { Tag } from '../types'
import { createTag, deleteTag, updateTag } from '../api/tags'

const props = defineProps<{
  tags: Tag[]
  activeTagId: number | null
}>()

const emit = defineEmits<{
  filter: [id: number]
  created: [tag: Tag]
  updated: [tag: Tag]
  deleted: [id: number]
}>()

const newName = ref('')
const newColor = ref('#2563eb')
const saving = ref(false)
const confirmDeleteId = ref<number | null>(null)
const error = ref('')

async function save(action: () => Promise<void>) {
  if (saving.value) {
    return
  }

  saving.value = true
  error.value = ''

  try {
    await action()
  } catch {
    error.value =
      'Die Änderung konnte nicht gespeichert werden. Versuche es erneut.'
  } finally {
    saving.value = false
  }
}

function handleCreate() {
  const name = newName.value.trim()
  if (!name) {
    return
  }

  return save(async () => {
    emit('created', await createTag(name, newColor.value))
    newName.value = ''
  })
}

async function handleRename(tag: Tag, event: Event) {
  const input = event.target as HTMLInputElement
  const name = input.value.trim()

  if (name && name !== tag.name) {
    await save(async () => {
      emit('updated', await updateTag(tag.id, name, tag.color))
    })
  }
  if (!name || error.value) {
    input.value = tag.name
  }
}

async function handleRecolor(tag: Tag, event: Event) {
  const input = event.target as HTMLInputElement

  await save(async () => {
    emit('updated', await updateTag(tag.id, tag.name, input.value))
  })
  if (error.value) {
    input.value = tag.color
  }
}

function handleDelete(id: number) {
  if (confirmDeleteId.value !== id) {
    confirmDeleteId.value = id
    return
  }

  return save(async () => {
    await deleteTag(id)
    confirmDeleteId.value = null
    emit('deleted', id)
  })
}
</script>

<template>
  <section class="tag-panel" aria-label="Tags">
    <p v-if="props.tags.length === 0" class="hint">
      Noch keine Tags. Lege unten deinen ersten an.
    </p>
    <template v-else>
      <p class="hint">Klicke auf einen Tag, um danach zu filtern.</p>
      <div class="tag-row">
        <button
          v-for="tag in props.tags"
          :key="tag.id"
          type="button"
          class="tag-chip"
          :style="{ '--tag-color': tag.color }"
          :data-filter-tag="tag.id"
          :aria-pressed="props.activeTagId === tag.id"
          @click="emit('filter', tag.id)"
        >
          {{ tag.name }}
        </button>
      </div>
    </template>

    <form class="tag-form" @submit.prevent="handleCreate">
      <input
        v-model="newColor"
        type="color"
        class="new-tag-color"
        aria-label="Farbe des neuen Tags"
      />
      <input
        v-model="newName"
        class="new-tag-name"
        maxlength="30"
        placeholder="Neuer Tag, z. B. Uni"
        aria-label="Name des neuen Tags"
      />
      <button type="submit" :disabled="saving || !newName.trim()">
        Tag anlegen
      </button>
    </form>

    <details v-if="props.tags.length > 0">
      <summary>Tags bearbeiten</summary>
      <div v-for="tag in props.tags" :key="tag.id" class="tag-form">
        <input
          type="color"
          class="edit-tag-color"
          :value="tag.color"
          :disabled="saving"
          :aria-label="`Farbe von „${tag.name}“`"
          @change="handleRecolor(tag, $event)"
        />
        <input
          class="edit-tag-name"
          maxlength="30"
          :value="tag.name"
          :disabled="saving"
          :aria-label="`Name von „${tag.name}“`"
          @change="handleRename(tag, $event)"
        />
        <button
          type="button"
          class="delete-tag"
          :disabled="saving"
          @click="handleDelete(tag.id)"
        >
          {{ confirmDeleteId === tag.id ? 'Wirklich löschen?' : 'Löschen' }}
        </button>
      </div>
    </details>

    <p v-if="error" role="alert">{{ error }}</p>
  </section>
</template>

<style scoped>
.tag-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  text-align: left;
}

.hint {
  margin: 0;
  font-size: 0.85em;
}

.tag-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

details .tag-form {
  margin-top: 8px;
}

summary {
  cursor: pointer;
}

.tag-form input:not([type='color']) {
  flex: 1 1 140px;
  min-width: 0;
}

.tag-form input,
.tag-form button {
  box-sizing: border-box;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text-h);
  font: inherit;
  font-size: 0.85em;
}

.tag-form input[type='color'] {
  width: 44px;
  padding: 4px;
  cursor: pointer;
}

.tag-form button {
  cursor: pointer;
}

.tag-form button:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
