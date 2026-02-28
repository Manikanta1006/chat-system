<script lang="ts">
  import { page } from '$app/stores';
</script>

<div class="min-h-screen flex items-center justify-center text-center px-6" style="background: var(--bg-primary)">
  <div>
    <div class="text-7xl font-black text-brand-500 mb-4">404</div>
    <h1 class="text-2xl font-bold text-white mb-2">Page not found</h1>
    <p class="text-sm mb-8" style="color: var(--text-muted)">
      The page <code class="text-brand-400">{$page.url.pathname}</code> doesn't exist.
    </p>
    <a href="/chat" class="btn-primary">Go to chat</a>
  </div>
</div>
