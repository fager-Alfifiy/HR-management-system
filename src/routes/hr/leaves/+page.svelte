
<script lang="ts">
  import { onMount } from 'svelte';
  import { CalendarDays } from '@lucide/svelte';
  import LeaveTable from '#lib/components/leaves/LeaveTable.svelte';

  const API = 'http://localhost:3001';

  type Employee = {
    id: string | number;
    first_name: string;
    last_name: string;
  };

  type Leave = {
    id: string | number;
    employeeId: string | number;
    leaveType?: string;
    startDate: string;
    endDate: string;
    status: string;
  };

  type Balance = {
    id: string;
    employeeId: string;
    year: number;
    leaveType: string;
    usedDays: number;
    remainingDays: number;
  };

  let employees: Employee[] = $state([]);
  let requests: Leave[] = $state([]);
  let loading = $state(true);
  let updating = $state('');
  let error = $state('');
  let success = $state('');

  async function loadData() {
    try {
      const responses = await Promise.all([
        fetch(`${API}/employees`, { cache: 'no-store' }),
        fetch(`${API}/leaveRequests`, { cache: 'no-store' })
      ]);

      if (responses.some(r => !r.ok)) {
        throw new Error();
      }

      [employees, requests] = await Promise.all(
        responses.map(r => r.json())
      );
    } catch {
      error = 'Unable to load leave requests.';
    } finally {
      loading = false;
    }
  }

  function employeeName(id: string | number) {
    const employee = employees.find(
      e => String(e.id) === String(id)
    );

    return employee
      ? `${employee.first_name} ${employee.last_name}`
      : 'Unknown Employee';
  }

  async function patchRecord(url: string, data: object) {
    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error('Unable to update record.');
    }
  }

  async function updateStatus(
    id: string | number,
    status: string
  ) {
    if (updating || !['Approved', 'Rejected'].includes(status)) {
      return;
    }

    error = '';
    success = '';
    updating = String(id);

    try {
      const response = await fetch(
        `${API}/leaveRequests/${id}`,
        { cache: 'no-store' }
      );

      if (!response.ok) {
        throw new Error('Request not found.');
      }

      const request: Leave = await response.json();

      if (request.status.toLowerCase() !== 'manager approved') {
        throw new Error('Request is not eligible for final approval.');
      }

      const user = JSON.parse(
        localStorage.getItem('currentUser') || '{}'
      );

      const requestUrl = `${API}/leaveRequests/${id}`;

      if (status === 'Approved') {
        const start = new Date(request.startDate);
        const end = new Date(request.endDate);
        const year = start.getUTCFullYear();

        const days =
          (end.getTime() - start.getTime()) / 86400000 + 1;

        if (!Number.isInteger(days) || days <= 0 ||
            year !== end.getUTCFullYear()) {
          throw new Error('Invalid leave dates.');
        }

        const approvedLeaves = await fetch(
          `${API}/leaveRequests`,
          { cache: 'no-store' }
        );

        if (!approvedLeaves.ok) {
          throw new Error('Unable to check overlapping requests.');
        }

        const allLeaves: Leave[] = await approvedLeaves.json();

        const overlapping = allLeaves.some(
          r =>
            String(r.id) !== String(id) &&
            String(r.employeeId) === String(request.employeeId) &&
            r.status.toLowerCase() === 'approved' &&
            r.startDate <= request.endDate &&
            r.endDate >= request.startDate
        );

        if (overlapping) {
          throw new Error('Overlapping approved leave exists.');
        }

        const balanceResponse = await fetch(
          `${API}/leaveBalances`,
          { cache: 'no-store' }
        );

        if (!balanceResponse.ok) {
          throw new Error('Unable to load leave balance.');
        }

        const balances: Balance[] = await balanceResponse.json();

        const balance = balances.find(
          b =>
            String(b.employeeId) === String(request.employeeId) &&
            Number(b.year) === year &&
            b.leaveType.toLowerCase() === request.leaveType?.toLowerCase()
        );

        if (!balance || balance.remainingDays < days) {
          throw new Error('Insufficient leave balance.');
        }

        const balanceUrl =
          `${API}/leaveBalances/${balance.id}`;

        await patchRecord(balanceUrl, {
          usedDays: Number(balance.usedDays) + days,
          remainingDays: Number(balance.remainingDays) - days
        });

        try {
          await patchRecord(requestUrl, {
            status: 'Approved',
            finalReviewedBy: user.id,
            finalReviewedAt: new Date().toISOString()
          });
        } catch {
          try {
            await patchRecord(balanceUrl, {
              usedDays: balance.usedDays,
              remainingDays: balance.remainingDays
            });
          } catch {
            throw new Error('Balance update requires manual verification.');
          }

          throw new Error('Approval failed. Balance restored.');
        }

        success = 'Request approved and leave balance updated.';

      } else {
        await patchRecord(requestUrl, {
          status: 'Rejected',
          finalReviewedBy: user.id,
          finalReviewedAt: new Date().toISOString()
        });

        success = 'Leave request rejected successfully.';
      }

      await loadData();

    } catch (err) {
      error = err instanceof Error
        ? err.message
        : 'Unable to process request.';
    } finally {
      updating = '';
    }
  }

  onMount(loadData);
</script>

<svelte:head>
  <title>Leave Management | HR Connect</title>
</svelte:head>

<section class="min-h-screen bg-[#FFF8F3] px-6 py-12 dark:bg-slate-900">
  <div class="mx-auto max-w-6xl">

    <h1 class="flex items-center gap-3 text-3xl font-bold dark:text-white">
      <CalendarDays class="text-[#C65D32]" />
      Leave Management
    </h1>

    <p class="mb-8 mt-3 text-slate-500 dark:text-slate-300">
      View and manage employee leave requests.
    </p>

    {#if success}
      <p class="mb-4 rounded-xl bg-green-50 p-4 text-green-700">
        {success}
      </p>
    {/if}

    {#if error}
      <p class="mb-4 rounded-xl bg-red-50 p-4 text-red-600">
        {error}
      </p>
    {/if}

    {#if loading}
      <p>Loading...</p>
    {:else}
      <LeaveTable
        {requests}
        {employeeName}
        {updating}
        onStatus={updateStatus}
        reviewableStatus="Manager Approved"
      />
    {/if}

  </div>
</section>