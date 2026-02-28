<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { supabase } from '$lib/supabase';
  import { getOrCreateConversation, loadMessages } from '$lib/stores/chat';
  import { onlineUsers } from '$lib/stores/chat';
  import Avatar from '$lib/components/Avatar.svelte';
  import Spinner from '$lib/components/Spinner.svelte';
  import type { Profile } from '$lib/types/database';

  let partner: Profile | null = null;
  let currentUserId = '';
  let loading = true;

  onMount(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { goto('/auth/login'); return; }
    currentUserId = session.user.id;

    const partnerId = $page.params.id;
    const { data } = await supabase.from('profiles').select('*').eq('id', partnerId).single();
    partner = data ?? null;
    loading = false;
  });

  async function startChat() {
    if (!partner) return;
    const convId = await getOrCreateConversation(currentUserId, partner.id);
    if (convId) {
      await loadMessages(convId, currentUserId);
      goto('/chat');
    }
  }

  $: isOnline = partner ? $onlineUsers.has(partner.id) : false;
</script>

<div class="flex h-screen" style="background: var(--bg-primary)">
  <div class="flex-1 flex flex-col max-w-lg mx-auto px-4 py-8">
    <div class="flex items-center gap-3 mb-8">
      <button class="btn-ghost" on:click={() => goto('/chat')}>
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
      </button>
      <h1 class="text-lg font-semibold text-white">Profile</h1>
    </div>

    {#if loading}
      <Spinner size="lg" center />
    {:else if partner}
      <div class="card p-8 flex flex-col items-center gap-5 text-center">
        <Avatar name={partner.username} src={partner.avatar_url} size="xl" online={isOnline} showStatus />

        <div>
          <h2 class="text-xl font-bold text-white">@{partner.username}</h2>
          {#if partner.full_name}
            <p class="text-sm mt-0.5" style="color: var(--text-muted)">{partner.full_name}</p>
          {/if}
          <span class="inline-flex items-center gap-1 mt-2 text-xs px-3 py-1 rounded-full"
                style="{isOnline ? 'background: rgba(34,197,94,0.1); color: #4ade80' : 'background: var(--bg-hover); color: var(--text-faint)'}">
            <span class="w-1.5 h-1.5 rounded-full {isOnline ? 'bg-green-500' : 'bg-gray-500'}"></span>
            {isOnline ? 'Active now' : 'Offline'}
          </span>
        </div>

        {#if partner.bio}
          <p class="text-sm text-center max-w-xs" style="color: var(--text-muted)">{partner.bio}</p>
        {/if}

        <div class="text-xs" style="color: var(--text-faint)">
          Member since {new Date(partner.created_at).toLocaleDateString([], { year: 'numeric', month: 'long' })}
        </div>

        <button class="btn-primary w-full mt-2" on:click={startChat}>
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
          </svg>
          Send a message
        </button>
      </div>
    {:else}
      <div class="text-center py-16">
        <p class="text-4xl mb-4">🤷</p>
        <p class="text-white font-semibold mb-1">User not found</p>
        <a href="/chat" class="text-sm text-brand-400 hover:text-brand-300">Go back to chat</a>
      </div>
    {/if}
  </div>
</div>
