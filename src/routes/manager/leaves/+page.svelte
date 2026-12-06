<script lang="ts">
  import { onMount } from 'svelte';
  import LeaveTable from '#lib/components/leaves/LeaveTable.svelte';

  const API = 'http://localhost:3001';

  type Employee = {
    id: string;
    first_name: string;
    last_name: string;
    managerId: string | null;
  };

  type Leave = {
    id: string | number;
    employeeId: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    status: string;
  };

  let team = $state<Employee[]>([]);
  let requests = $state<Leave[]>([]);
  let managerId = $state('');
  let updating = $state('');
  let error = $state('');

  async function loadData() {
    const responses = await Promise.all([
      fetch(`${API}/employees`),
      fetch(`${API}/leaveRequests`)
    ]);

    if (responses.some(r => !r.ok)) {
      throw new Error();
    }

  const [employees, leaves] = await Promise.all([
  responses[0].json() as Promise<Employee[]>,
  responses[1].json() as Promise<Leave[]>
]);
    team = employees.filter(
      e => e.managerId === managerId
    );

    requests = leaves.filter(
      r => team.some(e => e.id === String(r.employeeId))
    );
  }

  function employeeName(id: string | number) {
    const employee = team.find(e => e.id === String(id));

    return employee
      ? `${employee.first_name} ${employee.last_name}`
      : 'Unknown Employee';
  }

  async function updateStatus(
    id: string | number,
    status: string
  ) {
    const request = requests.find(r => r.id === id);

    if (
      !request ||
      request.status.toLowerCase() !== 'pending' ||
      !['Approved', 'Rejected'].includes(status)
    ) return;

    updating = String(id);
    error = '';

    try {
      const response = await fetch(
        `${API}/leaveRequests/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: status === 'Approved'
              ? 'Manager Approved'
              : 'Rejected',
            reviewedBy: managerId
          })
        }
      );
      if (!response.ok) throw new Error();
      await loadData();
    } catch {
      error = 'Unable to update request.';
    } finally {
      updating = '';
    }
  }
  onMount(async () => {
    try {
      const user = JSON.parse(
        localStorage.getItem('currentUser') || '{}'
      );
      managerId = String(user.employeeId ?? '');
      if (!managerId) throw new Error();
      await loadData();
    } catch {
      error = 'Unable to load team requests.';
    }
  });
</script>
<section class="min-h-screen bg-[#FFF8F3] p-8
                dark:bg-slate-900">
  <h1 class="mb-6 text-3xl font-bold">
    Team Leave Requests
  </h1>
  {#if error}
    <p class="mb-4 text-red-600">{error}</p>
  {/if}
  <LeaveTable
    {requests}
    {employeeName}
    {updating}
    onStatus={updateStatus}
  />
</section>