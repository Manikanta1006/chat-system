<script lang="ts">
  import { getInitials } from '$lib/utils/helpers';

  export let name: string = '';
  export let src: string | null = null;
  export let size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
  export let online: boolean = false;
  export let showStatus: boolean = false;

  const sizes = {
    xs: { avatar: 'w-6 h-6 text-xs',  dot: 'w-2 h-2 border' },
    sm: { avatar: 'w-8 h-8 text-xs',  dot: 'w-2.5 h-2.5 border' },
    md: { avatar: 'w-10 h-10 text-sm', dot: 'w-3 h-3 border-2' },
    lg: { avatar: 'w-12 h-12 text-sm', dot: 'w-3.5 h-3.5 border-2' },
    xl: { avatar: 'w-16 h-16 text-base', dot: 'w-4 h-4 border-2' },
  };
</script>

<div class="relative inline-flex flex-shrink-0">
  {#if src}
    <img
      {src}
      alt={name}
      class="avatar object-cover {sizes[size].avatar}"
    />
  {:else}
    <div class="avatar {sizes[size].avatar}">
      {getInitials(name || '?')}
    </div>
  {/if}

  {#if showStatus}
    <span
      class="online-dot {sizes[size].dot} {online ? 'bg-green-500' : 'bg-gray-500'}"
    ></span>
  {/if}
</div>
