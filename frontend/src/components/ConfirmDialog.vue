<script setup>
defineProps({
  noteTitle: { type: String, required: true },
});
const emit = defineEmits(['confirm', 'cancel']);
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirm-heading"
    @click.self="emit('cancel')"
  >
    <div class="w-full max-w-sm rounded-lg bg-card shadow-cardHover px-6 py-5 border border-line/60">
      <h2 id="confirm-heading" class="font-display text-lg font-semibold text-ink mb-2">
        Delete this note?
      </h2>
      <p class="font-body text-sm text-ink-soft mb-5">
        “{{ noteTitle }}” will be permanently removed. This can’t be undone.
      </p>
      <div class="flex justify-end gap-2">
        <button
          type="button"
          class="focus-ring rounded-md px-4 py-2 font-body text-sm font-medium text-ink-soft hover:text-ink"
          @click="emit('cancel')"
        >
          Cancel
        </button>
        <button
          type="button"
          class="focus-ring rounded-md bg-brick px-4 py-2 font-body text-sm font-medium text-paper hover:bg-brick/90"
          @click="emit('confirm')"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
</template>
