<script lang="ts">
  import { onMount } from 'svelte';
  import { protectRoute } from '#lib/auth.ts';
  import LogoutButton from '#lib/components/LogoutButton.svelte';

  let { children } = $props();
  let allowed = $state(false);

  onMount(() => {
    allowed = protectRoute('manager');
  });
</script>

{#if allowed}
  <div class="flex justify-end p-4">
    <LogoutButton />
  </div>

  {@render children()}
{/if}