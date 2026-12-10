<script lang="ts">
  import { Plus } from '@lucide/svelte';
  import BikesTabs from '$lib/components/finder/BikesTabs.svelte';
  import FinderSubnav from '$lib/components/finder/FinderSubnav.svelte';
  import ListingCard from '$lib/components/finder/ListingCard.svelte';
  import { STATUSES, formatMoney } from '$lib/finder-data';

  let { data, form } = $props();
  const selectCls = 'mt-1 block w-full min-h-[44px] rounded-md border border-border bg-surface-2 px-3 py-2';
</script>

<svelte:head><title>My finds · Bike Parts DB</title></svelte:head>

<div class="mb-4 flex items-center justify-between gap-3">
  <h1 class="font-display text-3xl tracking-wide text-accent">My finds</h1>
  <a href="/bikes/finder/finds/new" class="btn btn-primary" aria-keyshortcuts="c f">
    <Plus size={18} aria-hidden="true" /> Log a find
  </a>
</div>

<BikesTabs current="finder" inPlay={data.stats.inPlay} />
<FinderSubnav current="finds" candidateCount={data.candidatesTotal} findCount={data.stats.logged} />

{#if form?.error}
  <p role="alert" class="mb-4 rounded-md border border-danger-fg/50 bg-danger-fg/10 p-3 text-danger-fg">{form.error}</p>
{/if}

<h2 class="sr-only">Summary</h2>
<dl class="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
  {#each [[data.stats.logged, 'logged'], [data.stats.inPlay, 'still in play'], [data.stats.fits, 'fit all your rules'], [formatMoney(data.stats.lowest), 'lowest total in play']] as [value, label] (label)}
    <div class="flex flex-col-reverse rounded-lg border border-border bg-surface px-3 py-2">
      <dt class="text-sm text-ink-muted">{label}</dt>
      <dd class="m-0 font-display text-2xl font-semibold">{value}</dd>
    </div>
  {/each}
</dl>

<form method="GET" role="search" aria-label="Filter finds" class="mb-4 flex flex-wrap items-end gap-3">
  <div class="min-w-[9rem] flex-1">
    <label for="status" class="block text-sm text-ink-muted">Status</label>
    <select id="status" name="status" class={selectCls}>
      <option value="">In play</option>
      <option value="all" selected={data.filters.status === 'all'}>All</option>
      {#each STATUSES as s (s.value)}<option value={s.value} selected={data.filters.status === s.value}>{s.label}</option>{/each}
    </select>
  </div>
  <div class="min-w-[9rem] flex-1">
    <label for="sort" class="block text-sm text-ink-muted">Sort by</label>
    <select id="sort" name="sort" class={selectCls}>
      <option value="date">Newest first</option>
      <option value="total" selected={data.filters.sort === 'total'}>Lowest total</option>
    </select>
  </div>
  <button type="submit" class="btn btn-secondary">Filter</button>
</form>

<h2 class="sr-only">Finds</h2>
{#if data.listings.length}
  <div class="grid gap-3">
    {#each data.listings as listing (listing.id)}
      <ListingCard {listing} />
    {/each}
  </div>
{:else if data.stats.logged === 0}
  <p class="text-ink-muted">No finds yet. <a href="/bikes/finder/finds/new" class="text-accent underline">Log your first one</a>, or use “Log a find” on any candidate.</p>
{:else}
  <p class="text-ink-muted">Nothing here with that filter. <a href="/bikes/finder/finds?status=all" class="text-accent underline">Show all finds</a>.</p>
{/if}
