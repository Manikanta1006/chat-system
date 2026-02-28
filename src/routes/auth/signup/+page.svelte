<script lang="ts">
  import { goto } from '$app/navigation';
  import { signUp } from '$lib/stores/auth';
  import { isValidEmail, isValidUsername } from '$lib/utils/helpers';
  import Spinner from '$lib/components/Spinner.svelte';

  let fullName = '';
  let username = '';
  let email = '';
  let password = '';
  let confirmPassword = '';
  let showPassword = false;
  let loading = false;
  let success = false;
  let errors: Record<string, string> = {};

  function validate(): boolean {
    errors = {};
    if (!fullName.trim())                 errors.fullName = 'Full name is required';
    if (!username.trim())                 errors.username = 'Username is required';
    else if (!isValidUsername(username))  errors.username = '3–20 characters, letters, numbers, underscores only';
    if (!email.trim())                    errors.email = 'Email is required';
    else if (!isValidEmail(email))        errors.email = 'Enter a valid email address';
    if (!password)                        errors.password = 'Password is required';
    else if (password.length < 8)         errors.password = 'At least 8 characters required';
    if (password !== confirmPassword)     errors.confirmPassword = 'Passwords do not match';
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    loading = true;
    errors = {};
    const { error } = await signUp(email, password, username, fullName);
    if (error) {
      if (error.toLowerCase().includes('already')) errors.form = 'An account with this email already exists';
      else errors.form = error;
    } else {
      success = true;
    }
    loading = false;
  }

  let passwordStrength = 0;
  $: {
    let s = 0;
    if (password.length >= 8)  s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    passwordStrength = s;
  }

  const strengthLabel  = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['', 'bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
</script>

<div class="animate-fade-in">
  {#if success}
    <div class="text-center py-6 animate-slide-up">
      <div class="text-5xl mb-4">🎉</div>
      <h2 class="text-xl font-bold text-white mb-2">Account created!</h2>
      <p class="text-sm mb-6" style="color: var(--text-muted)">
        Check your email to confirm your account, then sign in.
      </p>
      <a href="/auth/login" class="btn-primary">Go to sign in</a>
    </div>
  {:else}
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-white mb-1">Create your account</h2>
      <p style="color: var(--text-muted)" class="text-sm">Join ChatApp and start messaging</p>
    </div>

    {#if errors.form}
      <div class="mb-4 px-4 py-3 rounded-xl text-sm font-medium animate-slide-up"
           style="background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.25); color: #f87171">
        {errors.form}
      </div>
    {/if}

    <div class="flex flex-col gap-3.5">
      <!-- Full Name -->
      <div>
        <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Full name</label>
        <input bind:value={fullName} type="text" placeholder="John Doe"
          class="input-field {errors.fullName ? '!border-red-500/60' : ''}" />
        {#if errors.fullName}<p class="mt-1 text-xs text-red-400">{errors.fullName}</p>{/if}
      </div>

      <!-- Username -->
      <div>
        <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Username</label>
        <div class="relative">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm" style="color: var(--text-faint)">@</span>
          <input bind:value={username} type="text" placeholder="johndoe"
            class="input-field pl-8 {errors.username ? '!border-red-500/60' : ''}"
            on:input={() => username = username.toLowerCase().replace(/[^a-z0-9_]/g, '')} />
        </div>
        {#if errors.username}<p class="mt-1 text-xs text-red-400">{errors.username}</p>{/if}
      </div>

      <!-- Email -->
      <div>
        <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Email address</label>
        <input bind:value={email} type="email" placeholder="you@example.com" autocomplete="email"
          class="input-field {errors.email ? '!border-red-500/60' : ''}" />
        {#if errors.email}<p class="mt-1 text-xs text-red-400">{errors.email}</p>{/if}
      </div>

      <!-- Password -->
      <div>
        <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Password</label>
        <div class="relative">
          <input bind:value={password} type={showPassword ? 'text' : 'password'} placeholder="Min. 8 characters"
            class="input-field pr-11 {errors.password ? '!border-red-500/60' : ''}" />
          <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 btn-ghost !px-1 !py-0.5 text-xs"
            on:click={() => showPassword = !showPassword}>
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>
        {#if password}
          <div class="mt-2 flex gap-1">
            {#each [1,2,3,4] as i}
              <div class="h-1 flex-1 rounded-full transition-all duration-300
                          {i <= passwordStrength ? strengthColors[passwordStrength] : 'bg-[var(--border)]'}"></div>
            {/each}
          </div>
          {#if passwordStrength > 0}
            <p class="mt-1 text-xs" style="color: var(--text-faint)">{strengthLabel[passwordStrength]} password</p>
          {/if}
        {/if}
        {#if errors.password}<p class="mt-1 text-xs text-red-400">{errors.password}</p>{/if}
      </div>

      <!-- Confirm Password -->
      <div>
        <label class="block text-sm font-medium mb-1.5" style="color: var(--text-muted)">Confirm password</label>
        <input bind:value={confirmPassword} type={showPassword ? 'text' : 'password'} placeholder="••••••••"
          class="input-field {errors.confirmPassword ? '!border-red-500/60' : ''}
                 {confirmPassword && password === confirmPassword ? '!border-green-500/50' : ''}" />
        {#if errors.confirmPassword}<p class="mt-1 text-xs text-red-400">{errors.confirmPassword}</p>{/if}
      </div>

      <!-- Submit -->
      <button class="btn-primary w-full mt-1" disabled={loading} on:click={handleSubmit}>
        {#if loading}<Spinner size="sm" />{/if}
        {loading ? 'Creating account...' : 'Create account'}
      </button>
    </div>

    <p class="mt-5 text-center text-sm" style="color: var(--text-muted)">
      Already have an account?
      <a href="/auth/login" class="text-brand-400 hover:text-brand-300 font-semibold ml-1 transition">Sign in</a>
    </p>
  {/if}
</div>
