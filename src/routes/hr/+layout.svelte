<script lang="ts">
  import { onMount } from 'svelte';
import { protectRoute } from '#lib/auth.ts';
  import LogoutButton from '#lib/components/LogoutButton.svelte';

  import {
    LayoutDashboard,
    UsersRound,
    CalendarDays
  } from '@lucide/svelte';

  import { page } from '$app/state';

  let { children } = $props();
  let allowed = $state(false);

  const navigation = [
    {
      icon: LayoutDashboard,
      label: 'Overview',
      href: '/hr/dashboard'
    },
    {
      icon: UsersRound,
      label: 'Employees',
      href: '/hr/employees'
    },
    {
      icon: CalendarDays,
      label: 'Leave Management',
      href: '/hr/leaves'
    }
  ];

  onMount(() => {
    allowed = protectRoute('hr');
  });
</script>

{#if allowed}
  <div class="flex min-h-screen">

    <aside class="w-64 shrink-0 border-r bg-white p-5
                  dark:border-slate-700 dark:bg-slate-800">

      <h2 class="mb-8 text-xl font-bold text-[#C65D32]">
        HR Workspace
      </h2>

      <nav class="space-y-2">
        {#each navigation as item}
          <a
            href={item.href}
            class="flex items-center gap-3 rounded-xl p-3
                   hover:bg-orange-50 dark:hover:bg-slate-700"
            class:text-orange-600={page.url.pathname === item.href}
          >
            <item.icon size={20} />
            {item.label}
          </a>
        {/each}
      </nav>

      <div class="mt-10">
        <LogoutButton />
      </div>

    </aside>

    <div class="min-w-0 flex-1">
      {@render children()}
    </div>

  </div>
{/if}