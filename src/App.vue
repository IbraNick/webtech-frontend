<script setup lang="ts">
import NoteList from './components/NoteList.vue'
import { sampleNotes } from './data/notes'
</script>

<template>
  <h1>EchoMind</h1>
  <p>Sprachnotizen – lokal transkribiert, einfach verwaltet.</p>
  <NoteList :notes="sampleNotes" />
</template>
