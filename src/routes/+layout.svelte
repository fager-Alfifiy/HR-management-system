
<script lang="ts">
  import '../app.css';
  import Navbar from '#lib/Navbar.svelte';

  let { children } = $props();
</script>

<div class="flex min-h-screen flex-col bg-white dark:bg-slate-900 dark:text-white">

  <Navbar />

  <main class="flex-1">
    {@render children()}
  </main>

  <footer class="border-t border-slate-200 bg-[#FFF8F3] px-6 py-6 text-center
                 dark:border-slate-700 dark:bg-slate-800">
    <p class="text-sm text-slate-500 dark:text-slate-300">
      © 2026 HR Connect.
    </p>
  </footer>

</div>