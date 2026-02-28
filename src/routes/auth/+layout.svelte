<script lang="ts">
  import { isAuthenticated } from '$lib/stores/auth';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  onMount(() => {
    if ($isAuthenticated) goto('/chat');
  });
</script>

<div class="min-h-screen flex" style="background: var(--bg-primary)">
  <!-- Left decorative panel -->
  <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12"
       style="background: linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)">
    <!-- Glow orbs -->
    <div class="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-20 blur-3xl"
         style="background: radial-gradient(circle, #6366f1, transparent)"></div>
    <div class="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full opacity-15 blur-3xl"
         style="background: radial-gradient(circle, #8b5cf6, transparent)"></div>

    <div class="relative z-10 text-center max-w-sm">
      <div class="w-20 h-20 rounded-3xl bg-brand-500/20 border border-brand-500/30
                  flex items-center justify-center text-4xl mx-auto mb-8">
        💬
      </div>
      <h1 class="text-4xl font-bold text-white mb-4">ChatApp</h1>
      <p class="text-lg" style="color: var(--text-muted)">
        Real-time one-to-one messaging.<br />
        Secure, fast, and beautiful.
      </p>

      <div class="mt-10 flex flex-col gap-3 text-left">
        {#each [
          { icon: '⚡', text: 'Messages delivered instantly via WebSockets' },
          { icon: '🔒', text: 'End-to-end secured with Row Level Security' },
          { icon: '👀', text: 'Read receipts and online presence' },
        ] as feature}
          <div class="flex items-center gap-3 px-4 py-3 rounded-xl"
               style="background: rgba(99,102,241,0.08); border: 1px solid rgba(99,102,241,0.15)">
            <span class="text-xl">{feature.icon}</span>
            <span class="text-sm" style="color: var(--text-muted)">{feature.text}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <!-- Right form panel -->
  <div class="flex-1 flex items-center justify-center p-6">
    <div class="w-full max-w-sm">
      <!-- Mobile logo -->
      <div class="lg:hidden text-center mb-8">
        <div class="w-14 h-14 rounded-2xl bg-brand-500/20 border border-brand-500/30
                    flex items-center justify-center text-3xl mx-auto mb-3">💬</div>
        <h1 class="text-2xl font-bold text-white">ChatApp</h1>
      </div>

      <slot />
    </div>
  </div>
</div>
