<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { slide } from 'svelte/transition';
  import Avatar from '$lib/components/Avatar.svelte';
  import Spinner from '$lib/components/Spinner.svelte';
  import {
    conversations, activeConvId, onlineUsers, totalUnread,
    isLoadingConvs, getOrCreateConversation, loadMessages,
    loadConversations
  } from '$lib/stores/chat';
  import { profileStore } from '$lib/stores/profile';
  import { signOut } from '$lib/stores/auth';
  import { formatTime, debounce } from '$lib/utils/helpers';
  import type { ConversationWithDetails, Profile } from '$lib/types/database';

  export let userId: string;

  const dispatch = createEventDispatcher<{ selectConv: string }>();

  let searchQuery = '';
  let searchResults: Profile[] = [];
  let isSearching = false;
  let showSearch = false;
  let showProfileMenu = false;

  const doSearch = debounce(async (q: string) => {
    if (q.length < 2) { searchResults = []; isSearching = false; return; }
    isSearching = true;
    searchResults = await profileStore.search(q, userId);
    isSearching = false;
  }, 300);

  $: doSearch(searchQuery);

  async function startChat(partner: Profile) {
    showSearch = false;
    searchQuery = '';
    searchResults = [];
    const convId = await getOrCreateConversation(userId, partner.id);
    if (convId) {
      await loadMessages(convId, userId);
      dispatch('selectConv', convId);
    }
  }

  async function selectConv(conv: ConversationWithDetails) {
    await loadMessages(conv.id, userId);
    dispatch('selectConv', conv.id);
  }

  function isOnline(uid: string) { return $onlineUsers.has(uid); }

  $: profile = $profileStore;
</script>

<aside class="w-80 flex-shrink-0 flex flex-col border-r" style="background: var(--bg-secondary); border-color: var(--border)">

  <!-- ── Header ─────────────────────────────────────────── -->
  <div class="h-16 px-4 flex items-center justify-between border-b flex-shrink-0" style="border-color: var(--border)">
    <div class="flex items-center gap-3">
      <a href="/chat/profile" class="flex items-center gap-3 hover:opacity-80 transition">
        <Avatar name={profile?.username ?? '?'} src={profile?.avatar_url} size="sm" online showStatus />
        <div class="hidden sm:block">
          <p class="text-sm font-semibold text-white leading-none">{profile?.username ?? '...'}</p>
          <p class="text-xs mt-0.5" style="color: var(--text-faint)">
            {$totalUnread > 0 ? `${$totalUnread} unread` : 'Online'}
          </p>
        </div>
      </a>
    </div>

    <div class="flex items-center gap-1">
      <!-- New chat button -->
      <button class="btn-ghost" title="New chat" on:click={() => { showSearch = !showSearch; searchQuery = ''; }}>
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
      </button>
      <!-- Sign out -->
      <button class="btn-ghost" title="Sign out" on:click={signOut}>
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
        </svg>
      </button>
    </div>
  </div>

  <!-- ── User Search Panel ───────────────────────────────── -->
  {#if showSearch}
    <div class="px-3 py-3 border-b" style="border-color: var(--border)" transition:slide={{ duration: 200 }}>
      <div class="relative">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style="color: var(--text-faint)" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
        </svg>
        <input
          bind:value={searchQuery}
          type="text"
          placeholder="Search users by username..."
          class="input-field pl-9 !py-2 !text-xs"
          autofocus
        />
        {#if isSearching}
          <div class="absolute right-3 top-1/2 -translate-y-1/2"><Spinner size="sm" /></div>
        {/if}
      </div>

      {#if searchResults.length > 0}
        <div class="mt-2 rounded-xl overflow-hidden border" style="border-color: var(--border)">
          {#each searchResults as user}
            <button
              class="w-full flex items-center gap-3 px-3 py-2.5 hover:opacity-80 transition text-left"
              style="background: var(--bg-card)"
              on:click={() => startChat(user)}
            >
              <Avatar name={user.username} src={user.avatar_url} size="sm" online={isOnline(user.id)} showStatus />
              <div class="min-w-0">
                <p class="text-sm font-medium text-white truncate">@{user.username}</p>
                {#if user.full_name}
                  <p class="text-xs truncate" style="color: var(--text-faint)">{user.full_name}</p>
                {/if}
              </div>
              <span class="ml-auto text-xs px-2 py-0.5 rounded-full" style="background: var(--accent-glow); color: var(--accent)">
                Chat
              </span>
            </button>
          {/each}
        </div>
      {:else if searchQuery.length >= 2 && !isSearching}
        <p class="text-center text-xs py-3" style="color: var(--text-faint)">No users found</p>
      {/if}
    </div>
  {/if}

  <!-- ── Section label ──────────────────────────────────── -->
  <div class="px-4 pt-4 pb-2 flex items-center justify-between flex-shrink-0">
    <p class="text-xs font-semibold uppercase tracking-widest" style="color: var(--text-faint)">Messages</p>
    {#if $isLoadingConvs}<Spinner size="sm" />{/if}
  </div>

  <!-- ── Conversations list ─────────────────────────────── -->
  <div class="flex-1 overflow-y-auto px-2 pb-4">
    {#if $conversations.length === 0 && !$isLoadingConvs}
      <div class="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div class="text-4xl mb-3">💬</div>
        <p class="text-sm font-medium text-white mb-1">No conversations yet</p>
        <p class="text-xs" style="color: var(--text-faint)">
          Click the + button to find users and start chatting
        </p>
      </div>
    {:else}
      {#each $conversations as conv (conv.id)}
        {@const active = $activeConvId === conv.id}
        {@const online = isOnline(conv.partner.id)}
        <button
          class="sidebar-item {active ? 'sidebar-item-active' : 'sidebar-item-inactive'} mb-0.5"
          on:click={() => selectConv(conv)}
        >
          <Avatar name={conv.partner.username} src={conv.partner.avatar_url} size="md" {online} showStatus />

          <div class="flex-1 min-w-0 text-left">
            <div class="flex items-center justify-between gap-2">
              <p class="text-sm font-semibold text-white truncate">@{conv.partner.username}</p>
              {#if conv.last_message}
                <span class="text-xs flex-shrink-0" style="color: var(--text-faint)">
                  {formatTime(conv.last_message.created_at)}
                </span>
              {/if}
            </div>
            <div class="flex items-center justify-between gap-2 mt-0.5">
              <p class="text-xs truncate {conv.unread_count > 0 ? 'text-white font-medium' : ''}" style="color: {conv.unread_count > 0 ? '' : 'var(--text-faint)'}">
                {#if conv.last_message}
                  {conv.last_message.is_deleted ? '🗑 Message deleted' : conv.last_message.content}
                {:else}
                  No messages yet
                {/if}
              </p>
              {#if conv.unread_count > 0}
                <span class="badge flex-shrink-0">{conv.unread_count > 9 ? '9+' : conv.unread_count}</span>
              {/if}
            </div>
          </div>
        </button>
      {/each}
    {/if}
  </div>
</aside>
