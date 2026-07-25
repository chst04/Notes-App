<script setup>
import { ref, onMounted, computed } from 'vue';
import { notesApi } from './api';
import NoteForm from './components/NoteForm.vue';
import NoteCard from './components/NoteCard.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';

const notes = ref([]);
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref('');
const editingNote = ref(null);
const pendingDelete = ref(null);

const noteCount = computed(() => notes.value.length);

async function loadNotes() {
  loading.value = true;
  errorMessage.value = '';
  try {
    notes.value = await notesApi.list();
  } catch (err) {
    errorMessage.value = `Couldn't load notes: ${err.message}`;
  } finally {
    loading.value = false;
  }
}

async function handleSubmit(payload) {
  saving.value = true;
  errorMessage.value = '';
  try {
    if (editingNote.value) {
      const updated = await notesApi.update(editingNote.value.id, payload);
      const idx = notes.value.findIndex((n) => n.id === updated.id);
      if (idx !== -1) notes.value[idx] = updated;
      editingNote.value = null;
    } else {
      const created = await notesApi.create(payload);
      notes.value.unshift(created);
    }
  } catch (err) {
    errorMessage.value = `Couldn't save note: ${err.message}`;
  } finally {
    saving.value = false;
  }
}

function startEdit(note) {
  editingNote.value = note;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEdit() {
  editingNote.value = null;
}

function requestDelete(note) {
  pendingDelete.value = note;
}

async function confirmDelete() {
  const note = pendingDelete.value;
  if (!note) return;
  try {
    await notesApi.remove(note.id);
    notes.value = notes.value.filter((n) => n.id !== note.id);
    if (editingNote.value?.id === note.id) editingNote.value = null;
  } catch (err) {
    errorMessage.value = `Couldn't delete note: ${err.message}`;
  } finally {
    pendingDelete.value = null;
  }
}

onMounted(loadNotes);
</script>

<template>
  <div class="min-h-full">
    <header class="border-b border-line/70">
      <div class="max-w-5xl mx-auto px-6 py-8">
        <p class="font-mono text-xs uppercase tracking-[0.2em] text-teal mb-1">
          File Management System
        </p>
        <h1 class="font-display text-4xl font-semibold text-ink">Index Cards</h1>
        <p class="font-body text-sm text-ink-soft mt-1">
          {{ noteCount }} {{ noteCount === 1 ? 'note' : 'notes' }} on the board
        </p>
      </div>
    </header>

    <main class="max-w-5xl mx-auto px-6 py-8 space-y-8">
      <NoteForm
        :editing-note="editingNote"
        :saving="saving"
        @submit="handleSubmit"
        @cancel="cancelEdit"
      />

      <p
        v-if="errorMessage"
        role="alert"
        class="font-body text-sm text-brick bg-brick/10 border border-brick/30 rounded-md px-4 py-3"
      >
        {{ errorMessage }}
      </p>

      <div v-if="loading" class="font-body text-sm text-ink-soft py-12 text-center">
        Loading notes…
      </div>

      <div
        v-else-if="notes.length === 0"
        class="font-body text-sm text-ink-soft py-16 text-center border border-dashed border-line rounded-lg"
      >
        No notes yet. Add your first one above.
      </div>

      <div v-else class="columns-1 sm:columns-2 lg:columns-3 gap-5 [column-fill:_balance]">
        <div v-for="note in notes" :key="note.id" class="mb-5">
          <NoteCard :note="note" @edit="startEdit" @delete="requestDelete" />
        </div>
      </div>
    </main>

    <ConfirmDialog
      v-if="pendingDelete"
      :note-title="pendingDelete.title"
      @confirm="confirmDelete"
      @cancel="pendingDelete = null"
    />
  </div>
</template>
