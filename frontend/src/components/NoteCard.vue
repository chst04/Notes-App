<script setup>
defineProps({
  note: { type: Object, required: true },
});

const emit = defineEmits(['edit', 'delete']);

function formatDate(iso) {
  // SQLite gives "YYYY-MM-DD HH:MM:SS" in UTC; make it readable.
  const d = new Date(iso.replace(' ', 'T') + 'Z');
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
</script>

<template>
  <article
    class="torn-edge group relative flex flex-col bg-card rounded-b-md shadow-card hover:shadow-cardHover transition-shadow duration-200 pt-5 px-5 pb-4 break-inside-avoid"
  >
    <!-- pin -->
    <span
      class="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-amber shadow-sm ring-2 ring-amber-dark/30"
      aria-hidden="true"
    ></span>

    <header class="flex items-start justify-between gap-3 mb-2">
      <h3 class="font-display text-lg font-semibold text-ink leading-snug">
        {{ note.title }}
      </h3>
      <div
        class="flex gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
      >
        <button
          type="button"
          class="focus-ring rounded p-1.5 text-ink-soft hover:text-teal hover:bg-teal/10"
          aria-label="Edit note"
          @click="emit('edit', note)"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
        </button>
        <button
          type="button"
          class="focus-ring rounded p-1.5 text-ink-soft hover:text-brick hover:bg-brick/10"
          aria-label="Delete note"
          @click="emit('delete', note)"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
        </button>
      </div>
    </header>

    <p class="font-body text-sm text-ink-soft whitespace-pre-wrap leading-relaxed flex-1">
      {{ note.content || '—' }}
    </p>

    <footer class="mt-4 pt-3 border-t border-line/70 flex items-center justify-between">
      <span class="font-mono text-[11px] uppercase tracking-wide text-ink-soft/70">
        {{ formatDate(note.updated_at) }}
      </span>
      <span class="font-mono text-[11px] text-ink-soft/50">#{{ note.id }}</span>
    </footer>
  </article>
</template>
