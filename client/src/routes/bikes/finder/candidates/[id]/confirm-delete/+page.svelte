<script lang="ts">
  import { TriangleAlert, Trash2 } from '@lucide/svelte';
  let { data, form } = $props();
</script>

<svelte:head><title>Delete {data.candidate.brand}? · Bike Parts DB</title></svelte:head>

<div class="mx-auto max-w-lg rounded-lg border border-danger-fg/40 bg-surface p-6">
  <h1 class="flex items-center gap-2 font-condensed text-2xl font-bold">
    <TriangleAlert size={24} class="text-for-sale" aria-hidden="true" />
    Delete this candidate?
  </h1>
  <p class="mt-3 text-ink-muted">
    You are about to delete <strong class="text-ink">{data.candidate.brand} · {data.candidate.models}</strong>.
  </p>
  <p class="mt-2 text-ink-muted">
    {#if data.linked > 0}
      The {data.linked} find{data.linked === 1 ? '' : 's'} logged against it will <strong class="text-ink">not</strong> be deleted — they just won’t be linked to it any more.
    {:else}
      No finds are linked to it.
    {/if}
    This cannot be undone.
  </p>
  {#if form?.error}
    <p role="alert" class="mt-4 rounded-md border border-danger-fg/50 bg-danger-fg/10 p-3 text-danger-fg">{form.error}</p>
  {/if}
  <div class="mt-6 flex justify-end gap-3">
    <a href={`/bikes/finder/candidates/${data.candidate.id}/edit`} class="btn btn-secondary">Cancel</a>
    <form method="POST">
      <button type="submit" class="btn btn-danger"><Trash2 size={18} aria-hidden="true" /> Delete candidate</button>
    </form>
  </div>
</div>
