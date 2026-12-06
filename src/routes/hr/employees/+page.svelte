<script lang="ts">
  import { onMount } from 'svelte';
  import { UsersRound, Search } from '@lucide/svelte';
  import EmployeeForm from '#lib/components/employees/EmployeeForm.svelte';
  import EmployeeTable from '#lib/components/employees/EmployeeTable.svelte';

type Employee = {
  id: string | number;
  first_name: string;
  last_name: string;
  email: string;
};
  const API = 'http://localhost:3001/employees';

  let employees = $state<Employee[]>([]);
  let selectedEmployee = $state<Employee | null>(null);
  let search = $state('');
  let loading = $state(true);
  let error = $state('');

  let filteredEmployees = $derived(
    employees.filter(e =>
      `${e.first_name} ${e.last_name} ${e.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  async function loadEmployees() {
    try {
      const response = await fetch(API);

      if (!response.ok) throw new Error();

      employees = await response.json();
      error = '';
    } catch {
      error = 'Unable to load employees.';
    } finally {
      loading = false;
    }
  }

  async function saveEmployee(data: Partial<Employee>) {
    const id = selectedEmployee?.id;

    const response = await fetch(
      id ? `${API}/${id}` : API,
      {
        method: id ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      }
    );

    if (!response.ok) {
      throw new Error('Unable to save employee.');
    }

    selectedEmployee = null;
    await loadEmployees();
  }

  function editEmployee(employee: Employee) {
    selectedEmployee = employee;
  }

  onMount(loadEmployees);
</script>

<svelte:head>
  <title>Employee Management | HR Connect</title>
</svelte:head>

<section class="min-h-screen bg-[#FFF8F3] px-6 py-10 dark:bg-slate-900">
  <div class="mx-auto max-w-6xl">

    <h1 class="flex items-center gap-3 text-3xl font-bold dark:text-white">
      <UsersRound class="text-[#C65D32]" />
      Employee Management
    </h1>

    <p class="mt-3 text-slate-500 dark:text-slate-300">
      Manage employee information and records.
    </p>

    <div class="my-8">
      <EmployeeForm
  employee={selectedEmployee}
  onSave={saveEmployee}
  onCancel={() => selectedEmployee = null}
/>
    </div>

    <div class="relative mb-6 max-w-md">
      <Search
        size={18}
        class="absolute left-3 top-3 text-slate-400"
      />

      <input
        type="search"
        bind:value={search}
        placeholder="Search employees..."
        class="w-full rounded-xl border-slate-200 pl-10
               dark:border-slate-700 dark:bg-slate-800 dark:text-white"
      />
    </div>

    <p class="mb-4 text-sm text-slate-500 dark:text-slate-300">
      Total Employees: {filteredEmployees.length}
    </p>

    {#if loading}
      <p>Loading employees...</p>
    {:else if error}
      <p class="text-red-600">{error}</p>
    {:else}
      <EmployeeTable
        employees={filteredEmployees}
        onEdit={editEmployee}
      />
    {/if}

  </div>
</section>