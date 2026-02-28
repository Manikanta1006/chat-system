<script lang="ts">
  import { goto } from '$app/navigation';
  import { signIn, authError } from '$lib/stores/auth';
  import { isValidEmail } from '$lib/utils/helpers';
  import Spinner from '$lib/components/Spinner.svelte';

  let email = '';
  let password = '';
  let loading = false;
  let showPassword = false;
  let errors: { email?: string; password?: string; form?: string } = {};

  function validate(): boolean {
    errors = {};
    if (!email.trim())       errors.email    = 'Email is required';
    else if (!isValidEmail(email)) errors.email = 'Enter a valid email address';
    if (!password)           errors.password = 'Password is required';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters';
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    loading = true;
    errors = {};
    const { error } = await signIn(email, password);
    if (error) {
      errors.form = error.includes('Invalid') ? 'Invalid email or password' : error;
    } else {
      goto('/chat');
    }
    loading = false;
  }
</script>

<div class="animate-fade-in">
  <div class="mb-8">
    <h2 class="text-2xl font-bold text-white mb-1">Welcome back</h2>
    <p style="color: var(--text-muted)" class="text-sm">Sign in to continue to ChatApp</p>
  </div>

  {#if errors.form}
    <div class="mb-5 px-4 py-3 rounded-xl text-sm font-medium animate-slide-up"
         style="background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.25); color: #f87171">
      {errors.form}
    </div>
  {/if}

  <div class="flex flex-col gap-4">
    <!-- Email -->
    <div>
      <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Email address</label>
      <input
        bind:value={email}
        type="email"
        placeholder="you@example.com"
        autocomplete="email"
        class="input-field {errors.email ? '!border-red-500/60' : ''}"
        on:keydown={(e) => e.key === 'Enter' && handleSubmit()}
      />
      {#if errors.email}
        <p class="mt-1 text-xs text-red-400">{errors.email}</p>
      {/if}
    </div>

    <!-- Password -->
    <div>
      <div class="flex items-center justify-between mb-1.5">
        <label class="text-sm font-medium" style="color: var(--text-muted)">Password</label>
        <a href="/auth/forgot-password" class="text-xs text-brand-400 hover:text-brand-300 transition">
          Forgot password?
        </a>
      </div>
      <div class="relative">
        <input
          bind:value={password}
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          autocomplete="current-password"
          class="input-field pr-11 {errors.password ? '!border-red-500/60' : ''}"
          on:keydown={(e) => e.key === 'Enter' && handleSubmit()}
        />
        <button
          type="button"
          class="absolute right-3 top-1/2 -translate-y-1/2 btn-ghost !px-1 !py-0.5 text-xs"
          on:click={() => showPassword = !showPassword}
        >
          {showPassword ? '🙈' : '👁️'}
        </button>
      </div>
      {#if errors.password}
        <p class="mt-1 text-xs text-red-400">{errors.password}</p>
      {/if}
    </div>

    <!-- Submit -->
    <button
      class="btn-primary w-full mt-1"
      disabled={loading}
      on:click={handleSubmit}
    >
      {#if loading}<Spinner size="sm" />{/if}
      {loading ? 'Signing in...' : 'Sign in'}
    </button>
  </div>

  <p class="mt-6 text-center text-sm" style="color: var(--text-muted)">
    Don't have an account?
    <a href="/auth/signup" class="text-brand-400 hover:text-brand-300 font-semibold ml-1 transition">
      Create one
    </a>
  </p>
</div>
