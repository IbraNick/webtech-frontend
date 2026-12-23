<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { updateNote } from '../api/notes'
import type { Note } from '../types'

const props = defineProps<{ note: Note }>()

const emit = defineEmits<{
  saved: [note: Note]
  cancel: []
}>()

const title = ref(props.note.title)
const transcript = ref(props.note.transcript)
const saving = ref(false)
const error = ref('')
const titleInput = ref<HTMLInputElement | null>(null)

onMounted(() => titleInput.value?.focus())

async function save() {
  const newTitle = title.value.trim()
  if (saving.value || !newTitle) {
    return
  }

  saving.value = true
  error.value = ''

  try {
    emit('saved', await updateNote(props.note.id, newTitle, transcript.value))
  } catch {
    error.value =
      'Die Notiz konnte nicht gespeichert werden. Versuche es erneut.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="note-editor" @submit.prevent="save">
    <input
      ref="titleInput"
      v-model="title"
      class="edit-title"
      maxlength="255"
      placeholder="Titel"
      aria-label="Titel"
      :disabled="saving"
    />
    <textarea
      v-model="transcript"
      class="edit-text"
      rows="8"
      placeholder="Text"
      aria-label="Text"
      :disabled="saving"
    ></textarea>
    <p v-if="error" role="alert">{{ error }}</p>
    <div class="editor-actions">
      <button
        type="button"
        class="cancel-button"
        :disabled="saving"
        @click="emit('cancel')"
      >
        Abbrechen
      </button>
      <button
        type="submit"
        class="save-button"
        :disabled="saving || !title.trim()"
      >
        {{ saving ? 'Speichert …' : 'Speichern' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.note-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.note-editor p {
  margin: 0;
}

.edit-title,
.edit-text {
  box-sizing: border-box;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text-h);
  font: inherit;
}

.edit-title {
  font-weight: 600;
}

.edit-text {
  resize: vertical;
}

.edit-title:focus-visible,
.edit-text:focus-visible {
  border-color: #e0a800;
  outline: 2px solid rgb(251 191 36 / 45%);
}

.editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.editor-actions button {
  height: 40px;
  padding: 0 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text-h);
  font: inherit;
  font-size: 0.85em;
  cursor: pointer;
}

.editor-actions .save-button {
  border-color: #e0a800;
  background: rgb(251 191 36 / 18%);
}

.editor-actions button:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
