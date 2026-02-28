<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { supabase } from '$lib/supabase';
  import { profileStore } from '$lib/stores/profile';
  import { signOut } from '$lib/stores/auth';
  import Avatar from '$lib/components/Avatar.svelte';
  import Spinner from '$lib/components/Spinner.svelte';

  let userId = '';
  let username = '';
  let fullName = '';
  let bio = '';
  let saving = false;
  let saved = false;
  let error = '';

  onMount(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { goto('/auth/login'); return; }
    userId = session.user.id;
    await profileStore.load(userId);
    const p = profileStore.get();
    if (p) {
      username = p.username;
      fullName = p.full_name ?? '';
      bio      = p.bio ?? '';
    }
  });

  async function handleSave() {
    saving = true;
    error = '';
    saved = false;
    const { error: err } = await profileStore.update(userId, {
      username: username.toLowerCase().trim(),
      full_name: fullName.trim(),
      bio: bio.trim()
    });
    if (err) error = err;
    else saved = true;
    saving = false;
  }

  $: profile = $profileStore;
</script>

<div class="flex h-screen" style="background: var(--bg-primary)">
  <!-- Back nav -->
  <div class="flex-1 flex flex-col max-w-lg mx-auto px-4 py-8">
    <div class="flex items-center gap-3 mb-8">
      <a href="/chat" class="btn-ghost">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
      </a>
      <h1 class="text-lg font-semibold text-white">Edit Profile</h1>
    </div>

    <div class="card p-6 flex flex-col items-center gap-6">
      <!-- Avatar -->
      <div class="relative">
        <Avatar name={profile?.username ?? '?'} src={profile?.avatar_url} size="xl" />
        <div class="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
             style="background: var(--accent); border: 2px solid var(--bg-card)">
          <span class="text-xs text-white">✎</span>
        </div>
      </div>

      {#if saved}
        <div class="w-full px-4 py-3 rounded-xl text-sm text-center"
             style="background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.25); color: #4ade80">
          ✓ Profile saved successfully
        </div>
      {/if}

      {#if error}
        <div class="w-full px-4 py-3 rounded-xl text-sm"
             style="background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.25); color: #f87171">
          {error}
        </div>
      {/if}

      <div class="w-full flex flex-col gap-4">
        <div>
          <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Username</label>
          <div class="relative">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm" style="color: var(--text-faint)">@</span>
            <input bind:value={username} type="text" class="input-field pl-8" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Full name</label>
          <input bind:value={fullName} type="text" placeholder="Your name" class="input-field" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Bio</label>
          <textarea bind:value={bio} rows="3" placeholder="Tell others about yourself..."
            class="input-field resize-none"></textarea>
        </div>

        <button class="btn-primary w-full" disabled={saving} on:click={handleSave}>
          {#if saving}<Spinner size="sm" />{/if}
          {saving ? 'Saving...' : 'Save changes'}
        </button>

        <button class="btn-ghost w-full text-red-400 hover:text-red-300 mt-2" on:click={signOut}>
          Sign out
        </button>
      </div>
    </div>
  </div>
</div>
