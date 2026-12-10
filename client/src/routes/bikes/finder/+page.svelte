<script lang="ts">
  import { enhance } from '$app/forms';
  import { page } from '$app/stores';
  import { Plus, ListPlus } from '@lucide/svelte';
  import BikesTabs from '$lib/components/finder/BikesTabs.svelte';
  import FinderSubnav from '$lib/components/finder/FinderSubnav.svelte';
  import CandidateCard from '$lib/components/finder/CandidateCard.svelte';
  import { MATERIALS, EXCEPTION_BRANDS, LATER_MODEL_YEAR } from '$lib/finder-data';

  let { data, form } = $props();

  // Current filters as a query string, so the no-JS star POST keeps them.
  const qs = $derived(
    [...$page.url.searchParams.entries()]
      .filter(([k]) => !k.startsWith('/'))
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&')
  );
  const filtered = $derived(!!(data.filters.q || data.filters.material || data.filters.fits || data.filters.starred));
  const selectCls = 'mt-1 block w-full min-h-[44px] rounded-md border border-border bg-surface-2 px-3 py-2';
</script>

<svelte:head><title>Finder · Bike Parts DB</title></svelte:head>

<div class="mb-4 flex items-center justify-between gap-3">
  <h1 class="font-display text-3xl tracking-wide text-accent">Finder</h1>
  <a href="/bikes/finder/finds/new" class="btn btn-primary" aria-keyshortcuts="c f">
    <Plus size={18} aria-hidden="true" /> Log a find
  </a>
</div>

<BikesTabs current="finder" inPlay={data.inPlay} />
<FinderSubnav current="candidates" candidateCount={data.total} findCount={data.findsTotal} />

<h2 class="sr-only">Candidates</h2>
<p class="mb-4 text-sm text-ink-muted">
  26″ mountain bikes with rim brakes and 8+ rear cogs. Steel preferred; aluminum when it’s from
  {EXCEPTION_BRANDS.join(', ')} or {LATER_MODEL_YEAR} or later.
</p>

{#if form?.error}
  <p role="alert" class="mb-4 rounded-md border border-danger-fg/50 bg-danger-fg/10 p-3 text-danger-fg">{form.error}</p>
{/if}
<div role="status">
  {#if form?.imported !== undefined}
    <p class="mb-4 rounded-md border border-keep/40 p-3 text-keep">
      {form.imported === 0 ? 'The starter list is already in your candidates.' : `Added ${form.imported} candidates from the starter list.`}
    </p>
  {/if}
</div>

{#if data.total === 0}
  <section class="rounded-lg border border-border bg-surface p-4">
    <h3 class="font-condensed text-lg font-semibold">Start your list</h3>
    <p class="mt-1 text-ink-muted">
      Add the starter list of 40 brand and model lines that fit these rules, or add your own one at a time. You can edit or delete any of them later.
    </p>
    <div class="mt-4 flex flex-wrap gap-3">
      <form method="POST" action="?/importStarter" use:enhance>
        <button type="submit" class="btn btn-primary"><ListPlus size={18} aria-hidden="true" /> Add the starter list</button>
      </form>
      <a href="/bikes/finder/candidates/new" class="btn btn-secondary"><Plus size={18} aria-hidden="true" /> Add a candidate</a>
    </div>
  </section>
{:else}
  <form method="GET" role="search" aria-label="Filter candidates" class="mb-4 flex flex-wrap items-end gap-3">
    <div class="min-w-[10rem] flex-1">
      <label for="q" class="block text-sm text-ink-muted">Search</label>
      <input id="q" name="q" type="search" value={data.filters.q} class={selectCls} />
    </div>
    <div class="min-w-[9rem] flex-1">
      <label for="material" class="block text-sm text-ink-muted">Frame</label>
      <select id="material" name="material" class={selectCls}>
        <option value="">Any</option>
        {#each MATERIALS as m (m.value)}<option value={m.value} selected={data.filters.material === m.value}>{m.label}</option>{/each}
      </select>
    </div>
    <div class="min-w-[9rem] flex-1">
      <label for="fits" class="block text-sm text-ink-muted">Fits because</label>
      <select id="fits" name="fits" class={selectCls}>
        <option value="">Any reason</option>
        <option value="steel" selected={data.filters.fits === 'steel'}>Steel</option>
        <option value="brand" selected={data.filters.fits === 'brand'}>Aluminum · Klein/Cannondale/KHS</option>
        <option value="later" selected={data.filters.fits === 'later'}>Aluminum · later model</option>
        <option value="no" selected={data.filters.fits === 'no'}>Doesn’t fit</option>
      </select>
    </div>
    <div class="min-w-[8rem] flex-1">
      <label for="starred" class="block text-sm text-ink-muted">Shortlist</label>
      <select id="starred" name="starred" class={selectCls}>
        <option value="">All</option>
        <option value="1" selected={data.filters.starred === '1'}>Starred only</option>
      </select>
    </div>
    <div class="flex gap-2">
      <button type="submit" class="btn btn-secondary">Filter</button>
      {#if filtered}<a href="/bikes/finder" class="btn btn-secondary">Clear</a>{/if}
    </div>
  </form>

  <p class="mb-3 text-sm text-ink-muted" role="status">{data.candidates.length} of {data.total} candidates</p>

  {#if data.candidates.length}
    <div class="grid gap-3 sm:grid-cols-2">
      {#each data.candidates as candidate (candidate.id)}
        <CandidateCard {candidate} {qs} />
      {/each}
    </div>
  {:else}
    <p class="text-ink-muted">No candidates match. <a href="/bikes/finder" class="text-accent underline">Clear the filters</a>.</p>
  {/if}

  <div class="mt-6 flex flex-wrap gap-3">
    <a href="/bikes/finder/candidates/new" class="btn btn-secondary"><Plus size={18} aria-hidden="true" /> Add a candidate</a>
    <form method="POST" action="?/importStarter" use:enhance>
      <button type="submit" class="btn btn-secondary"><ListPlus size={18} aria-hidden="true" /> Add missing starter models</button>
    </form>
  </div>
{/if}
