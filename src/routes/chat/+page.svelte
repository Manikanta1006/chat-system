<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { supabase } from '$lib/supabase';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import ChatWindow from '$lib/components/ChatWindow.svelte';
  import { activeConvId } from '$lib/stores/chat';
  import { profileStore } from '$lib/stores/profile';

  let userId = '';
  let mobileSidebarOpen = true;

  onMount(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { goto('/auth/login'); return; }
    userId = session.user.id;
  });

  function handleSelectConv(e: CustomEvent<string>) {
    mobileSidebarOpen = false;
  }

  $: showSidebar = mobileSidebarOpen || !$activeConvId;
  $: showChat    = !!$activeConvId;
</script>

<!-- Mobile: toggle sidebar / chat. Desktop: side by side -->
{#if userId}
  <!-- Sidebar -->
  <div class="
    {showSidebar ? 'flex' : 'hidden'} md:flex
    w-full md:w-80 flex-shrink-0
  ">
    <Sidebar {userId} on:selectConv={handleSelectConv} />
  </div>

  <!-- Chat or Empty State -->
  <div class="
    {showChat && !mobileSidebarOpen ? 'flex' : 'hidden'} md:flex
    flex-1 flex-col overflow-hidden
  ">
    {#if $activeConvId}
      <!-- Back button (mobile) -->
      <div class="md:hidden">
        <button
          class="absolute top-4 left-4 z-10 btn-ghost"
          on:click={() => { mobileSidebarOpen = true; activeConvId.set(null); }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
      </div>
      <ChatWindow {userId} convId={$activeConvId} />
    {/if}
  </div>

  <!-- Desktop empty state -->
  {#if !$activeConvId}
    <div class="hidden md:flex flex-1 flex-col items-center justify-center text-center px-8"
         style="background: var(--bg-primary)">
      <div class="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl mb-6"
           style="background: var(--accent-glow); border: 1px solid rgba(99,102,241,0.2)">
        💬
      </div>
      <h2 class="text-xl font-semibold text-white mb-2">Select a conversation</h2>
      <p class="text-sm max-w-xs" style="color: var(--text-faint)">
        Choose an existing conversation from the sidebar or click <strong class="text-white">+</strong> to start a new one
      </p>
    </div>
  {/if}
{/if}
