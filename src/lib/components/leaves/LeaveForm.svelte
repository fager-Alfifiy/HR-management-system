<script lang="ts">
  let { onSave }: {
    onSave: (data: {
      leaveType: string;
      startDate: string;
      endDate: string;
      reason: string;
    }) => Promise<void>;
  } = $props();

  let leaveType = $state('Annual');
  let startDate = $state('');
  let endDate = $state('');
  let reason = $state('');
  let saving = $state(false);
  let error = $state('');
  let success = $state('');

  const leaveTypes = ['Annual', 'Sick', 'Other'];

  async function submit(e: SubmitEvent) {
    e.preventDefault();

    error = '';
    success = '';

    if (!leaveTypes.includes(leaveType)) {
      error = 'Invalid leave type.';
      return;
    }

    if (!startDate || !endDate || endDate < startDate) {
      error = 'Please select valid leave dates.';
      return;
    }

    saving = true;

    try {
      await onSave({
        leaveType, startDate, endDate, reason
      });

      success = 'Leave request submitted successfully.';
      startDate = '';
      endDate = '';
      reason = '';

    } catch (err) {
      error = err instanceof Error
        ? err.message
        : 'Unable to submit request.';
    } finally {
      saving = false;
    }
  }

  const fieldClass =
    'w-full rounded-xl border-slate-200 dark:bg-slate-700 dark:text-white';
</script>

<form
  onsubmit={submit}
  class="space-y-4 rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800"
>
  <h2 class="text-xl font-bold dark:text-white">
    New Leave Request
  </h2>

  <label class="block">
    Leave Type
    <select bind:value={leaveType} class={fieldClass}>
      {#each leaveTypes as type}
        <option value={type}>{type}</option>
      {/each}
    </select>
  </label>

  <div class="grid gap-4 sm:grid-cols-2">
    <label>
      Start Date
      <input type="date" bind:value={startDate}
        required class={fieldClass} />
    </label>

    <label>
      End Date
      <input type="date" bind:value={endDate}
        min={startDate} required class={fieldClass} />
    </label>
  </div>

  <label class="block">
    Reason
    <textarea bind:value={reason}
      required class={fieldClass}></textarea>
  </label>

  {#if error}
    <p class="text-sm text-red-600">{error}</p>
  {/if}

  {#if success}
    <p class="text-sm text-green-600">{success}</p>
  {/if}

  <button
    type="submit"
    disabled={saving}
    class="rounded-xl bg-[#C65D32] px-6 py-3 text-white disabled:opacity-50"
  >
    {saving ? 'Submitting...' : 'Submit Request'}
  </button>
</form>