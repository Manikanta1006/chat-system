<script lang="ts">
  import { afterUpdate } from 'svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  import MessageBubble from '$lib/components/MessageBubble.svelte';
  import Spinner from '$lib/components/Spinner.svelte';
  import {
    messages, activeConversation, isLoadingMessages, onlineUsers, typingUsers,
    sendMessage, deleteMessage, broadcastTyping, subscribeTyping
  } from '$lib/stores/chat';
  import { isSameDay, dayLabel } from '$lib/utils/helpers';
  import type { MessageWithSender } from '$lib/types/database';

  export let userId: string;
  export let convId: string;

  let input = '';
  let sending = false;
  let messagesEl: HTMLElement;
  let typingTimer: ReturnType<typeof setTimeout>;
  let isTyping = false;

  // Subscribe to typing for this conv
  $: if (convId) subscribeTyping(convId);

  afterUpdate(() => {
    if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
  });

  async function handleSend() {
    const content = input.trim();
    if (!content || sending) return;
    input = '';
    sending = true;
    stopTyping();
    await sendMessage(convId, userId, content);
    sending = false;
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleInput() {
    if (!isTyping) {
      isTyping = true;
      broadcastTyping(convId, userId, true);
    }
    clearTimeout(typingTimer);
    typingTimer = setTimeout(stopTyping, 2000);
  }

  function stopTyping() {
    if (isTyping) {
      isTyping = false;
      broadcastTyping(convId, userId, false);
    }
    clearTimeout(typingTimer);
  }

  function needsDaySeparator(msgs: MessageWithSender[], index: number): boolean {
    if (index === 0) return true;
    return !isSameDay(msgs[index - 1].created_at, msgs[index].created_at);
  }

  function isContinuation(msgs: MessageWithSender[], index: number): boolean {
    if (index === 0) return false;
    const prev = msgs[index - 1];
    const curr = msgs[index];
    return (
      prev.sender_id === curr.sender_id &&
      new Date(curr.created_at).getTime() - new Date(prev.created_at).getTime() < 3 * 60 * 1000
    );
  }

  $: conv = $activeConversation;
  $: partnerIsTyping = [...$typingUsers].some(id => id !== userId);
  $: partnerOnline = conv ? $onlineUsers.has(conv.partner.id) : false;
</script>

<div class="flex-1 flex flex-col overflow-hidden">

  <!-- ── Chat Header ──────────────────────────────────── -->
  {#if conv}
    <div class="h-16 px-4 flex items-center gap-3 border-b flex-shrink-0" style="background: var(--bg-secondary); border-color: var(--border)">
      <Avatar name={conv.partner.username} src={conv.partner.avatar_url} size="md" online={partnerOnline} showStatus />
      <div class="flex-1 min-w-0">
        <p class="font-semibold text-white text-sm">@{conv.partner.username}</p>
        <p class="text-xs transition-all duration-200" style="color: var(--text-faint)">
          {#if partnerIsTyping}
            <span class="text-brand-400">
              <span class="animate-pulse-dot">●</span>
              <span class="animate-pulse-dot" style="animation-delay:0.2s">●</span>
              <span class="animate-pulse-dot" style="animation-delay:0.4s">●</span>
              typing...
            </span>
          {:else if partnerOnline}
            <span class="text-green-400">Active now</span>
          {:else if conv.partner.last_seen}
            Last seen {new Date(conv.partner.last_seen).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          {:else}
            Offline
          {/if}
        </p>
      </div>

      <!-- View profile -->
      <a href="/chat/profile/{conv.partner.id}" class="btn-ghost text-xs">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
        </svg>
      </a>
    </div>
  {/if}

  <!-- ── Messages Area ──────────────────────────────── -->
  <div
    bind:this={messagesEl}
    class="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-1"
    style="background: var(--bg-primary)"
  >
    {#if $isLoadingMessages}
      <div class="flex-1 flex items-center justify-center">
        <Spinner size="lg" center />
      </div>
    {:else if $messages.length === 0}
      <div class="flex-1 flex flex-col items-center justify-center text-center px-6">
        <Avatar name={conv?.partner.username ?? '?'} size="xl" />
        <p class="text-white font-semibold mt-4 mb-1">@{conv?.partner.username}</p>
        <p class="text-sm" style="color: var(--text-faint)">
          No messages yet. Say hello! 👋
        </p>
      </div>
    {:else}
      {#each $messages as msg, i (msg.id)}
        {@const mine = msg.sender_id === userId}
        {@const continuation = isContinuation($messages, i)}

        <!-- Day separator -->
        {#if needsDaySeparator($messages, i)}
          <div class="flex items-center gap-3 my-3">
            <div class="flex-1 h-px" style="background: var(--border)"></div>
            <span class="text-xs px-3 py-1 rounded-full" style="background: var(--bg-card); color: var(--text-faint)">
              {dayLabel(msg.created_at)}
            </span>
            <div class="flex-1 h-px" style="background: var(--border)"></div>
          </div>
        {/if}

        <div class="{continuation ? 'mt-0.5' : 'mt-3'}">
          <MessageBubble
            message={msg}
            isMine={mine}
            showAvatar={!continuation && !mine}
            on:delete={(e) => deleteMessage(e.detail)}
          />
        </div>
      {/each}
    {/if}
  </div>

  <!-- ── Message Input ──────────────────────────────── -->
  <div class="px-4 py-3 border-t flex-shrink-0" style="background: var(--bg-secondary); border-color: var(--border)">
    <div class="flex items-end gap-3 px-4 py-3 rounded-2xl border transition-all duration-150"
         style="background: var(--bg-card); border-color: var(--border)">
      <textarea
        bind:value={input}
        on:keydown={handleKeydown}
        on:input={handleInput}
        placeholder="Write a message..."
        rows="1"
        class="flex-1 bg-transparent text-sm text-white placeholder-[color:var(--text-faint)]
               resize-none focus:outline-none min-h-[22px] max-h-36 overflow-y-auto py-0.5 leading-relaxed"
      ></textarea>

      <button
        class="btn-primary !px-3 !py-2.5 flex-shrink-0 {!input.trim() ? '!opacity-40' : ''}"
        disabled={!input.trim() || sending}
        on:click={handleSend}
      >
        {#if sending}
          <Spinner size="sm" />
        {:else}
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
          </svg>
        {/if}
      </button>
    </div>
    <p class="text-xs mt-2 text-center" style="color: var(--text-faint)">
      Enter to send · Shift+Enter for new line
    </p>
  </div>
</div>
