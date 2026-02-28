<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { goto } from '$app/navigation';
  import { supabase } from '$lib/supabase';
  import { authUser } from '$lib/stores/auth';
  import { profileStore } from '$lib/stores/profile';
  import {
    loadConversations, subscribePresence, unsubscribeAll
  } from '$lib/stores/chat';

  onMount(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { goto('/auth/login'); return; }

    await loadConversations(session.user.id);
    subscribePresence(session.user.id);
  });

  onDestroy(() => unsubscribeAll());
</script>

<div class="flex h-screen overflow-hidden" style="background: var(--bg-primary)">
  <slot />
</div>
