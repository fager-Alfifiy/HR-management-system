<script lang="ts">
  import { onMount } from 'svelte';
  import { protectRoute } from '#lib/auth.ts';

  let { children } = $props();
  let allowed = $state(false);

  onMount(() => {
    allowed = protectRoute('admin');
  });
</script>

{#if allowed}
  {@render children()}
{/if}