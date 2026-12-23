<script setup lang="ts">
import { ref } from 'vue'
import NoteEditor from './NoteEditor.vue'
import TagPicker from './TagPicker.vue'
import { highlight, previewText } from '../search'
import type { Note, Tag } from '../types'

const props = defineProps<{
  notes: Note[]
  deletingIds: number[]
  tags: Tag[]
  savingTagsIds: number[]
  searchQuery: string
}>()

const emit = defineEmits<{
  'delete-note': [id: number]
  'toggle-favorite': [note: Note]
  'toggle-tag': [note: Note, tagId: number]
  'create-tag': [note: Note, name: string, color: string]
  edited: [note: Note]
}>()

const editingIds = ref<number[]>([])

function stopEditing(id: number) {
  editingIds.value = editingIds.value.filter((editingId) => editingId !== id)
}

function handleSaved(note: Note) {
  stopEditing(note.id)
  emit('edited', note)
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
</script>

<template>
  <TransitionGroup name="note" tag="ul" class="note-list">
    <li
      v-for="note in props.notes"
      :key="note.id"
      class="note-row"
      :class="{ deleting: props.deletingIds.includes(note.id) }"
    >
      <div v-if="editingIds.includes(note.id)" class="note-card">
        <NoteEditor
          :note="note"
          @saved="handleSaved"
          @cancel="stopEditing(note.id)"
        />
      </div>
      <div v-else class="note-card">
        <h3>
          <template
            v-for="(part, index) in highlight(note.title, props.searchQuery)"
            :key="index"
          >
            <mark v-if="part.match">{{ part.text }}</mark>
            <template v-else>{{ part.text }}</template>
          </template>
        </h3>
        <time :datetime="note.createdAt">{{ formatDate(note.createdAt) }}</time>
        <span v-if="note.updatedAt" class="edited-at">
          · bearbeitet am {{ formatDate(note.updatedAt) }}
        </span>
        <div class="note-body">
          <p>
            <template
              v-for="(part, index) in highlight(
                previewText(note.transcript, props.searchQuery),
                props.searchQuery,
              )"
              :key="index"
            >
              <mark v-if="part.match">{{ part.text }}</mark>
              <template v-else>{{ part.text }}</template>
            </template>
          </p>
          <div v-if="note.tags.length > 0" class="tag-row note-tags">
            <span
              v-for="tag in note.tags"
              :key="tag.id"
              class="tag-chip"
              :style="{ '--tag-color': tag.color }"
            >
              {{ tag.name }}
            </span>
          </div>
        </div>

        <div class="note-actions">
          <button
            type="button"
            class="edit-button"
            :aria-label="`Notiz „${note.title}“ bearbeiten`"
            @click="editingIds.push(note.id)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.8z M14.5 6l3 3"
              />
            </svg>
          </button>

          <TagPicker
            :note-title="note.title"
            :tags="props.tags"
            :selected-ids="note.tags.map((tag) => tag.id)"
            :saving="props.savingTagsIds.includes(note.id)"
            @toggle="emit('toggle-tag', note, $event)"
            @create="(name, color) => emit('create-tag', note, name, color)"
          />

          <button
            type="button"
            class="favorite-button"
            :aria-label="`Notiz „${note.title}“ als Favorit markieren`"
            :aria-pressed="note.favorite"
            @click="emit('toggle-favorite', note)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"
              />
            </svg>
          </button>

          <button
            type="button"
            class="delete-button"
            :aria-label="`Notiz „${note.title}“ löschen`"
            :disabled="props.deletingIds.includes(note.id)"
            @click="emit('delete-note', note.id)"
          >
            <span class="trash-icon" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </li>
  </TransitionGroup>
</template>

<style scoped>
.note-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.note-card {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px 16px;
  position: relative;
  background: var(--bg);
}

.note-card h3 {
  margin: 0;
  /* Platz für die vier Knöpfe rechts oben */
  padding-right: 168px;
  overflow-wrap: anywhere;
  color: var(--text-h);
}

.note-card time,
.edited-at {
  font-size: 0.85em;
  color: var(--text);
}

.note-row {
  border-radius: 8px;
}

/* Nur beim Löschen abschneiden, sonst wäre das Tag-Menü nicht ganz sichtbar */
.note-row.deleting {
  overflow: hidden;
}

.note-body {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px 16px;
  margin-top: 6px;
}

.note-body p {
  margin: 0;
  flex: 1 1 260px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.note-card mark {
  border-radius: 3px;
  background: rgb(251 191 36 / 45%);
  color: inherit;
}

.note-tags {
  justify-content: flex-end;
  max-width: 100%;
  margin-left: auto;
}

.note-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
}

.edit-button,
.favorite-button,
.delete-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
}

.edit-button svg,
.favorite-button svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linejoin: round;
  transition: fill 150ms ease;
}

.edit-button:hover,
.edit-button:focus-visible,
.favorite-button:hover,
.favorite-button:focus-visible,
.favorite-button[aria-pressed='true'] {
  color: #e0a800;
}

.favorite-button[aria-pressed='true'] svg {
  fill: #fbbf24;
}

.delete-button:hover,
.delete-button:focus-visible {
  color: #b91c1c;
  background: #fee2e2;
}

.delete-button:disabled {
  opacity: 0.5;
  cursor: wait;
}

.trash-icon {
  position: relative;
  box-sizing: border-box;
  width: 12px;
  height: 13px;
  margin-top: 5px;
  border: 2px solid currentColor;
  border-top: 0;
  border-radius: 0 0 3px 3px;
}

.trash-icon::before,
.trash-icon::after {
  content: '';
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  background: currentColor;
}

.trash-icon::before {
  top: -3px;
  width: 16px;
  height: 2px;
}

.trash-icon::after {
  top: -6px;
  width: 6px;
  height: 3px;
  border-radius: 2px 2px 0 0;
}

.deleting.note-leave-active {
  background: #b91c1c;
  transition: opacity 600ms ease;
}

.deleting.note-leave-active .note-card {
  transition: transform 600ms ease;
}

.deleting.note-leave-to {
  opacity: 0;
}

.deleting.note-leave-to .note-card {
  transform: translateX(100%);
}

@media (max-width: 480px) {
  .edit-button,
  .favorite-button,
  .delete-button {
    width: 36px;
  }

  .note-card h3 {
    padding-right: 136px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .deleting.note-leave-active,
  .deleting.note-leave-active .note-card {
    transition: none;
  }
}
</style>
