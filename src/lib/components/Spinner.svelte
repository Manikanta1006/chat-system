<script lang="ts">
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let center: boolean = false;

  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
</script>

<div class={center ? 'flex items-center justify-center w-full h-full' : 'inline-flex'}>
  <div
    class="animate-spin rounded-full border-2 border-[var(--border)] border-t-brand-500 {sizes[size]}"
  ></div>
</div>
