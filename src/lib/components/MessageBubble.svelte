<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  import { formatClock } from '$lib/utils/helpers';
  import type { MessageWithSender } from '$lib/types/database';

  export let message: MessageWithSender;
  export let isMine: boolean;
  export let showAvatar: boolean = true;

  const dispatch = createEventDispatcher<{ delete: string }>();
  let showActions = false;
</script>

<div
  class="group flex items-end gap-2 animate-fade-in {isMine ? 'flex-row-reverse' : 'flex-row'}"
  on:mouseenter={() => showActions = true}
  on:mouseleave={() => showActions = false}
>
  <!-- Avatar -->
  {#if !isMine}
    <div class="flex-shrink-0 mb-1">
      {#if showAvatar}
        <Avatar name={message.sender.username} src={message.sender.avatar_url} size="xs" />
      {:else}
        <div class="w-6 h-6"></div>
      {/if}
    </div>
  {/if}

  <!-- Bubble -->
  <div class="max-w-xs lg:max-w-md xl:max-w-lg relative">
    {#if message.is_deleted}
      <div class="px-4 py-2.5 rounded-2xl text-xs italic border" style="background: var(--bg-card); color: var(--text-faint); border-color: var(--border)">
        🗑 This message was deleted
      </div>
    {:else}
      <div class="{isMine ? 'message-bubble-mine' : 'message-bubble-theirs'}">
        <p class="whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>
      </div>
    {/if}

    <!-- Timestamp + Read receipt -->
    <div class="flex items-center gap-1.5 mt-1 {isMine ? 'justify-end' : 'justify-start'}">
      <span class="text-xs" style="color: var(--text-faint)">{formatClock(message.created_at)}</span>
      {#if isMine && !message.is_deleted}
        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 {message.is_read ? 'text-brand-400' : ''}"
             style="color: {message.is_read ? '' : 'var(--text-faint)'}"
             viewBox="0 0 24 24" fill="currentColor">
          <path d="M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41L6 19l1.41-1.41L1.83 12 .41 13.41z"/>
        </svg>
      {/if}
    </div>

    <!-- Delete action (own messages only) -->
    {#if isMine && showActions && !message.is_deleted}
      <button
        class="absolute -left-8 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center
               opacity-0 group-hover:opacity-100 transition-all duration-150"
        style="background: var(--bg-hover)"
        title="Delete message"
        on:click={() => dispatch('delete', message.id)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
        </svg>
      </button>
    {/if}
  </div>
</div>
