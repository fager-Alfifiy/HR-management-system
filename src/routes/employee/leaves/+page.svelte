<script lang="ts">
  import { onMount } from 'svelte';
  import { CalendarDays } from '@lucide/svelte';
  import LeaveForm from '#lib/components/leaves/LeaveForm.svelte';
  import LeaveTable from '#lib/components/leaves/LeaveTable.svelte';

  const API = 'http://localhost:3001';

  type Balance = {
    id: string;
    employeeId: string;
    year: number;
    leaveType: string;
    remainingDays: number;
  };

  type Leave = {
    id: string;
    employeeId: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    status: string;
  };

  type LeaveData = {
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
  };

  let employeeId = $state('');
  let requests = $state<Leave[]>([]);
  let error = $state('');

  async function loadRequests() {
  const response = await fetch(`${API}/leaveRequests`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Unable to load requests.');
  }

  const data: Leave[] = await response.json();

  requests = data.filter(
    r => String(r.employeeId) === String(employeeId)
  );
}

  async function addRequest(data: LeaveData) {
    if (!employeeId) {
      throw new Error('Employee account is not linked.');
    }

    const { leaveType, startDate, endDate } = data;

    if (
      !['Annual', 'Sick', 'Other'].includes(leaveType) ||
      !startDate || !endDate || endDate < startDate
    ) {
      throw new Error('Invalid leave details.');
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const year = start.getUTCFullYear();

    if (year !== end.getUTCFullYear()) {
      throw new Error('Select dates within the same year.');
    }

    const days =
      (end.getTime() - start.getTime()) / 86400000 + 1;

   const response = await fetch(`${API}/leaveBalances`);

    if (!response.ok) {
      throw new Error('Unable to check leave balance.');
    }

    const balances: Balance[] = await response.json();
    const balance = balances.find(
  b =>
    String(b.employeeId) === String(employeeId) &&
    b.leaveType.toLowerCase() === leaveType.toLowerCase() &&
    Number(b.year) === year
);
    if (!balance || balance.remainingDays < days) {
      throw new Error('Insufficient leave balance.');
    }
    const result = await fetch(`${API}/leaveRequests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        employeeId,
        ...data,
        days,
        status: 'Pending',
        reviewedBy: null
      })
    });
    if (!result.ok) {
      throw new Error('Unable to save request.');
    }

    const savedRequest: Leave = await result.json();

    console.log('Saved request:', savedRequest);

    await loadRequests();

    const exists = requests.some(
      r => String(r.id) === String(savedRequest.id)
    );

    if (!exists) {
      throw new Error('Request could not be verified.');
    }
  }

  onMount(async () => {
    try {
      const user = JSON.parse(
        localStorage.getItem('currentUser') || '{}'
      );

      employeeId = String(user.employeeId ?? '');

      if (!employeeId) {
        throw new Error('Employee account is not linked.');
      }

      await loadRequests();

    } catch {
      error = 'Unable to load employee leave information.';
    }
  });
</script>|
<svelte:head>
  <title>My Leaves | HR Connect</title>
</svelte:head>

<section class="min-h-screen bg-[#FFF8F3] px-6 py-10
                dark:bg-slate-900">

  <div class="mx-auto max-w-5xl space-y-8">

    <h1 class="flex items-center gap-3 text-3xl font-bold">
      <CalendarDays class="text-[#C65D32]" />
      My Leave Requests
    </h1>

    {#if error}
      <p class="text-red-600">{error}</p>
    {:else if employeeId}
      <LeaveForm onSave={addRequest} />

      <LeaveTable
        {requests}
        employeeName={() => 'My Account'}
        updating=""
      />
    {/if}

  </div>
</section>