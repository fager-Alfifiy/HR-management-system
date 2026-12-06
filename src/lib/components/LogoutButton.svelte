<script lang="ts">
  import { LogOut } from '@lucide/svelte';
import { logout } from '#lib/auth.ts';
</script>

<button
  onclick={logout}
  class="flex items-center gap-2 rounded-xl px-4 py-2
         text-red-600 hover:bg-red-50 dark:hover:bg-slate-700"
>
  <LogOut size={19} />
  Logout
</button>