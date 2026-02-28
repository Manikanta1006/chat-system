<script lang="ts">
  import { writable } from 'svelte/store';
  import { fly } from 'svelte/transition';

  interface Toast {
    id: number;
    type: 'success' | 'error' | 'info';
    message: string;
  }

  const toasts = writable<Toast[]>([]);
  let nextId = 0;

  export function addToast(type: Toast['type'], message: string, duration = 3500) {
    const id = ++nextId;
    toasts.update(t => [...t, { id, type, message }]);
    setTimeout(() => toasts.update(t => t.filter(x => x.id !== id)), duration);
  }

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ'
  };

  const colors = {
    success: 'bg-green-500/10 border-green-500/30 text-green-400',
    error:   'bg-red-500/10 border-red-500/30 text-red-400',
    info:    'bg-brand-500/10 border-brand-500/30 text-brand-400'
  };
</script>

<div class="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
  {#each $toasts as toast (toast.id)}
    <div
      transition:fly={{ y: -16, duration: 200 }}
      class="flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-sm
             text-sm font-medium shadow-lg pointer-events-auto
             {colors[toast.type]}"
    >
      <span class="text-base">{icons[toast.type]}</span>
      {toast.message}
    </div>
  {/each}
</div>
