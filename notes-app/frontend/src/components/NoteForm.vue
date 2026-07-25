<script setup>
import { reactive, watch, ref } from 'vue';

const props = defineProps({
  editingNote: { type: Object, default: null },
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(['submit', 'cancel']);

const form = reactive({ title: '', content: '' });
const titleInput = ref(null);
const error = ref('');

watch(
  () => props.editingNote,
  (note) => {
    form.title = note?.title ?? '';
    form.content = note?.content ?? '';
    error.value = '';
    titleInput.value?.focus();
  },
  { immediate: true }
);

function handleSubmit() {
  if (!form.title.trim()) {
    error.value = 'Give the note a title before saving.';
    return;
  }
  error.value = '';
  emit('submit', { title: form.title.trim(), content: form.content });
  if (!props.editingNote) {
    form.title = '';
    form.content = '';
  }
}

function handleCancel() {
  form.title = '';
  form.content = '';
  error.value = '';
  emit('cancel');
}
</script>

<template>
  <section
    class="bg-card rounded-lg shadow-card px-6 py-5 border border-line/60"
    aria-labelledby="composer-heading"
  >
    <h2 id="composer-heading" class="font-display text-xl font-semibold text-ink mb-4">
      {{ editingNote ? 'Edit note' : 'New note' }}
    </h2>

    <form class="space-y-3" @submit.prevent="handleSubmit">
      <div>
        <label for="note-title" class="sr-only">Title</label>
        <input
          id="note-title"
          ref="titleInput"
          v-model="form.title"
          type="text"
          placeholder="Title"
          maxlength="120"
          class="focus-ring w-full rounded-md border border-line bg-paper/40 px-3 py-2 font-display text-base text-ink placeholder:text-ink-soft/50"
        />
      </div>

      <div>
        <label for="note-content" class="sr-only">Content</label>
        <textarea
          id="note-content"
          v-model="form.content"
          rows="4"
          placeholder="Write something down…"
          class="focus-ring w-full resize-y rounded-md border border-line bg-paper/40 px-3 py-2 font-body text-sm text-ink-soft placeholder:text-ink-soft/50"
        ></textarea>
      </div>

      <p v-if="error" class="text-sm font-body text-brick" role="alert">
        {{ error }}
      </p>

      <div class="flex items-center gap-2 pt-1">
        <button
          type="submit"
          :disabled="saving"
          class="focus-ring inline-flex items-center gap-2 rounded-md bg-teal px-4 py-2 font-body text-sm font-medium text-paper hover:bg-teal-dark disabled:opacity-60 transition-colors"
        >
          {{ saving ? 'Saving…' : editingNote ? 'Save changes' : 'Add note' }}
        </button>
        <button
          v-if="editingNote"
          type="button"
          class="focus-ring rounded-md px-4 py-2 font-body text-sm font-medium text-ink-soft hover:text-ink"
          @click="handleCancel"
        >
          Cancel
        </button>
      </div>
    </form>
  </section>
</template>
