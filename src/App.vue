<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import NoteList from './components/NoteList.vue'
import TagPanel from './components/TagPanel.vue'
import type { Note, Tag } from './types'
import {
  createNote,
  deleteNote,
  fetchNotes,
  setFavorite,
  setNoteTags,
} from './api/notes'
import { createTag, fetchTags } from './api/tags'
import { matchesSearch } from './search'
import { isSortKey, sortNotes, sortOptions, type SortKey } from './sort'

const notes = ref<Note[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const title = ref('')
const transcript = ref('')
const deletingIds = ref<number[]>([])
const deleteError = ref('')
const favoriteError = ref('')
const showOnlyFavorites = ref(false)
const searchQuery = ref('')
const savedSort = localStorage.getItem('sort')
const sortKey = ref<SortKey>(isSortKey(savedSort) ? savedSort : 'newest')
const tags = ref<Tag[]>([])
const showTagPanel = ref(false)
const activeTagId = ref<number | null>(null)
const savingTagsIds = ref<number[]>([])
const tagError = ref('')

const favoriteCount = computed(
  () => notes.value.filter((note) => note.favorite).length,
)
const activeTag = computed(() =>
  tags.value.find((tag) => tag.id === activeTagId.value),
)
const visibleNotes = computed(() =>
  sortNotes(
    notes.value.filter(
      (note) =>
        (!showOnlyFavorites.value || note.favorite) &&
        (activeTagId.value === null ||
          note.tags.some((tag) => tag.id === activeTagId.value)) &&
        matchesSearch(note, searchQuery.value),
    ),
    sortKey.value,
  ),
)

watch(sortKey, (key) => localStorage.setItem('sort', key))

const savedTheme = localStorage.getItem('theme')
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
  ? 'dark'
  : 'light'

const theme = ref(
  savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : systemTheme
)

watchEffect(() => {
  document.documentElement.dataset.theme = theme.value
})

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  localStorage.setItem('theme', theme.value)
}

onMounted(loadTags)

onMounted(async () => {
  try {
    notes.value = await fetchNotes()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error'
  } finally {
    loading.value = false
  }
})

async function handleCreateNote() {
  try {
    error.value = null

    const newNote = await createNote(title.value, transcript.value)
    notes.value.push(newNote)

    title.value = ''
    transcript.value = ''
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unknown error'
  }
}

async function handleDeleteNote(id: number) {
  if (deletingIds.value.includes(id)) {
    return
  }

  deleteError.value = ''
  deletingIds.value.push(id)

  try {
    await deleteNote(id)
    notes.value = notes.value.filter((note) => note.id !== id)
  } catch {
    deleteError.value = 'Die Notiz konnte nicht gelöscht werden. Versuche es erneut.'
  } finally {
    deletingIds.value = deletingIds.value.filter((deletingId) => deletingId !== id)
  }
}

function replaceNote(updated: Note) {
  notes.value = notes.value.map((existing) =>
    existing.id === updated.id ? updated : existing,
  )
}

async function handleToggleFavorite(note: Note) {
  favoriteError.value = ''

  try {
    const updated = await setFavorite(note.id, !note.favorite)
    replaceNote(updated)
  } catch {
    favoriteError.value =
      'Der Favorit konnte nicht gespeichert werden. Versuche es erneut.'
  }
}
async function loadTags() {
  try {
    setTags(await fetchTags())
  } catch {
    tagError.value = 'Die Tags konnten nicht geladen werden.'
  }
}

function setTags(newTags: Tag[]) {
  tags.value = newTags.sort((a, b) => a.name.localeCompare(b.name, 'de'))
}

function toggleTagFilter(id: number) {
  activeTagId.value = activeTagId.value === id ? null : id
}

function handleTagUpdated(updated: Tag) {
  const replace = (tag: Tag) => (tag.id === updated.id ? updated : tag)
  setTags(tags.value.map(replace))
  notes.value = notes.value.map((note) => ({
    ...note,
    tags: note.tags.map(replace),
  }))
}

function handleTagDeleted(id: number) {
  const keep = (tag: Tag) => tag.id !== id
  setTags(tags.value.filter(keep))
  notes.value = notes.value.map((note) => ({
    ...note,
    tags: note.tags.filter(keep),
  }))
  if (activeTagId.value === id) {
    activeTagId.value = null
  }
}

async function handleToggleNoteTag(note: Note, tagId: number) {
  const currentIds = note.tags.map((tag) => tag.id)
  const newIds = currentIds.includes(tagId)
    ? currentIds.filter((id) => id !== tagId)
    : [...currentIds, tagId]

  tagError.value = ''
  savingTagsIds.value.push(note.id)

  try {
    const updated = await setNoteTags(note.id, newIds)
    replaceNote(updated)
  } catch {
    tagError.value =
      'Die Tags der Notiz konnten nicht gespeichert werden. Versuche es erneut.'
  } finally {
    savingTagsIds.value = savingTagsIds.value.filter((id) => id !== note.id)
  }
}
async function handleCreateNoteTag(note: Note, name: string, color: string) {
  tagError.value = ''
  savingTagsIds.value.push(note.id)

  try {
    const tag = await createTag(name, color)
    setTags([...tags.value, tag])
    await handleToggleNoteTag(note, tag.id)
  } catch {
    tagError.value =
      'Der Tag konnte nicht angelegt werden. Versuche es erneut.'
  } finally {
    savingTagsIds.value = savingTagsIds.value.filter((id) => id !== note.id)
  }
}
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="theme === 'light' ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren'"
    @click="toggleTheme"
  >
    <span aria-hidden="true">{{ theme === 'light' ? '☾' : '☀' }}</span>
  </button>

  <h1>EchoMind</h1>
  <p>Sprachnotizen – lokal transkribiert, einfach verwaltet.</p>

  <input v-model="title" placeholder="Titel eingeben" />
  <input v-model="transcript" placeholder="Transkript" />
  <button @click="handleCreateNote()">Hinzufügen</button>

  <div class="tiles">
    <button
      type="button"
      class="tile favorites-tile"
      :aria-pressed="showOnlyFavorites"
      @click="showOnlyFavorites = !showOnlyFavorites"
    >
      <span class="tile-title">★ Favoriten</span>
      <span class="tile-count">{{ favoriteCount }}</span>
    </button>
    <button
      type="button"
      class="tile tags-tile"
      :class="{ active: showTagPanel || activeTag }"
      :aria-expanded="showTagPanel"
      @click="showTagPanel = !showTagPanel"
    >
      <span class="tile-title"># Tags</span>
      <span class="tile-count">{{ tags.length }}</span>
    </button>
  </div>

  <TagPanel
    v-if="showTagPanel"
    :tags="tags"
    :active-tag-id="activeTagId"
    @filter="toggleTagFilter"
    @created="setTags([...tags, $event])"
    @updated="handleTagUpdated"
    @deleted="handleTagDeleted"
  />
  <div class="note-tools">
    <input
      v-model="searchQuery"
      type="search"
      class="note-search"
      placeholder="Notizen durchsuchen"
      aria-label="Notizen in Überschrift und Text durchsuchen"
    />
    <select v-model="sortKey" class="note-sort" aria-label="Notizen sortieren">
      <option
        v-for="option in sortOptions"
        :key="option.key"
        :value="option.key"
      >
        {{ option.label }}
      </option>
    </select>
  </div>
  <p v-if="activeTag" class="active-filter">
    Gefiltert nach
    <button
      type="button"
      class="tag-chip"
      :style="{ '--tag-color': activeTag.color }"
      :aria-label="`Filter „${activeTag.name}“ entfernen`"
      @click="activeTagId = null"
    >
      {{ activeTag.name }} ✕
    </button>
  </p>

  <p v-if="loading">Loading notes...</p>
  <p v-else-if="error">{{ error }}</p>
  <p v-else-if="showOnlyFavorites && favoriteCount === 0">
    Noch keine Favoriten. Klicke bei einer Notiz auf den Stern.
  </p>
  <p v-else-if="notes.length > 0 && visibleNotes.length === 0">
    Keine passenden Notizen gefunden.
  </p>
  <NoteList
    v-else
    :notes="visibleNotes"
    :deleting-ids="deletingIds"
    :tags="tags"
    :saving-tags-ids="savingTagsIds"
    :search-query="searchQuery"
    @delete-note="handleDeleteNote"
    @toggle-favorite="handleToggleFavorite"
    @toggle-tag="handleToggleNoteTag"
    @create-tag="handleCreateNoteTag"
    @edited="replaceNote"
  />
  <p v-if="deleteError" role="alert">{{ deleteError }}</p>
  <p v-if="favoriteError" role="alert">{{ favoriteError }}</p>
  <p v-if="tagError" role="alert">{{ tagError }}</p>
</template>