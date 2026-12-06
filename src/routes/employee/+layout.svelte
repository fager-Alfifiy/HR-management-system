<script lang="ts">
  import { onMount } from 'svelte';
  import { protectRoute } from '#lib/auth.ts';

  let { children } = $props();
  let allowed = $state(false);

  onMount(() => {
    allowed = protectRoute('employee');
  });
</script>

{#if allowed}
  {@render children()}
{/if}