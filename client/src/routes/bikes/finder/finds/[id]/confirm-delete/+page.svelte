<script lang="ts">
  import { TriangleAlert, Trash2 } from '@lucide/svelte';
  import { listingTitle } from '$lib/finder-data';
  let { data, form } = $props();
  const title = $derived(listingTitle(data.listing) || data.listing.brand);
</script>

<svelte:head><title>Delete {title}? · Bike Parts DB</title></svelte:head>

<div class="mx-auto max-w-lg rounded-lg border border-danger-fg/40 bg-surface p-6">
  <h1 class="flex items-center gap-2 font-condensed text-2xl font-bold">
    <TriangleAlert size={24} class="text-for-sale" aria-hidden="true" />
    Delete this find?
  </h1>
  <p class="mt-3 text-ink-muted">You are about to delete <strong class="text-ink">{title}</strong> from your finds.</p>
  <p class="mt-2 text-ink-muted">
    {#if data.listing.bike}A bike you already added from it is kept.{/if}
    This cannot be undone.
  </p>
  {#if form?.error}
    <p role="alert" class="mt-4 rounded-md border border-danger-fg/50 bg-danger-fg/10 p-3 text-danger-fg">{form.error}</p>
  {/if}
  <div class="mt-6 flex justify-end gap-3">
    <a href="/bikes/finder/finds" class="btn btn-secondary">Cancel</a>
    <form method="POST">
      <button type="submit" class="btn btn-danger"><Trash2 size={18} aria-hidden="true" /> Delete find</button>
    </form>
  </div>
</div>
