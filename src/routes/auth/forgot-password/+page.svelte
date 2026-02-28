<script lang="ts">
  import { resetPassword } from '$lib/stores/auth';
  import Spinner from '$lib/components/Spinner.svelte';

  let email = '';
  let loading = false;
  let sent = false;
  let error = '';

  async function handleSubmit() {
    if (!email.trim()) return;
    loading = true;
    error = '';
    const { error: err } = await resetPassword(email);
    if (err) error = err;
    else sent = true;
    loading = false;
  }
</script>

<div class="animate-fade-in">
  {#if sent}
    <div class="text-center py-6">
      <div class="text-5xl mb-4">📧</div>
      <h2 class="text-xl font-bold text-white mb-2">Check your email</h2>
      <p class="text-sm" style="color: var(--text-muted)">
        We've sent a password reset link to <strong class="text-white">{email}</strong>
      </p>
      <a href="/auth/login" class="btn-secondary mt-6 inline-flex">Back to sign in</a>
    </div>
  {:else}
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-white mb-1">Reset password</h2>
      <p style="color: var(--text-muted)" class="text-sm">
        Enter your email and we'll send you a reset link.
      </p>
    </div>

    {#if error}
      <div class="mb-4 px-4 py-3 rounded-xl text-sm" style="background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.25); color: #f87171">
        {error}
      </div>
    {/if}

    <div class="flex flex-col gap-4">
      <div>
        <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Email address</label>
        <input bind:value={email} type="email" placeholder="you@example.com"
          class="input-field"
          on:keydown={(e) => e.key === 'Enter' && handleSubmit()} />
      </div>

      <button class="btn-primary w-full" disabled={loading || !email.trim()} on:click={handleSubmit}>
        {#if loading}<Spinner size="sm" />{/if}
        {loading ? 'Sending...' : 'Send reset link'}
      </button>

      <a href="/auth/login" class="btn-secondary w-full text-center">Back to sign in</a>
    </div>
  {/if}
</div>
