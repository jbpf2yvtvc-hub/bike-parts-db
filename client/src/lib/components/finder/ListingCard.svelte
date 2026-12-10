<script lang="ts">
  import { enhance } from '$app/forms';
  import { ExternalLink, MapPin, Pencil, Bike } from '@lucide/svelte';
  import DeleteConfirm from '$lib/components/DeleteConfirm.svelte';
  import ListingStatusBadge from './ListingStatusBadge.svelte';
  import RuleBadges from './RuleBadges.svelte';
  import {
    CONDITIONS,
    formatMoney,
    isInPlay,
    labelOf,
    listingTitle,
    listingTotal,
    ruleCheck,
    safeHttpUrl
  } from '$lib/finder-data';
  import type { FinderListingRecord } from '$lib/types';

  let { listing }: { listing: FinderListingRecord } = $props();

  const title = $derived(listingTitle(listing) || listing.brand);
  const href = $derived(safeHttpUrl(listing.url));
  const total = $derived(listingTotal(listing));
  const rules = $derived(ruleCheck(listing));
  const meta = $derived(
    [listing.frame_size, labelOf(CONDITIONS, listing.condition), listing.site].filter(Boolean)
  );
  const headingId = $derived(`listing-${listing.id}`);
</script>

<article class="rounded-lg border border-border bg-surface p-4" aria-labelledby={headingId}>
  <div class="flex items-start justify-between gap-3">
    <div>
      <ListingStatusBadge status={listing.status} />
      <h3 id={headingId} class="mt-1.5 font-condensed text-lg font-semibold heading-cased">
        {#if href}
          <a {href} target="_blank" rel="noopener" class="inline-flex items-baseline gap-1.5 text-ink hover:underline">
            {title}<ExternalLink size={14} class="text-ink-muted" aria-hidden="true" />
            <span class="sr-only">(listing, opens in a new tab)</span>
          </a>
        {:else}
          {title}
        {/if}
      </h3>
    </div>
    <div class="shrink-0 text-right">
      <p class="font-display text-xl font-semibold">{formatMoney(total)}</p>
      {#if listing.shipping}
        <p class="text-xs text-ink-muted">{formatMoney(listing.price ?? 0)} + {formatMoney(listing.shipping)} ship</p>
      {/if}
    </div>
  </div>

  {#if meta.length || listing.location}
    <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-ink-muted">
      {#each meta as m, i (i)}
        <span>{m}</span>{#if i < meta.length - 1 || listing.location}<span aria-hidden="true">·</span>{/if}
      {/each}
      {#if listing.location}
        <span class="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" />{listing.location}</span>
      {/if}
    </p>
  {/if}

  <div class="mt-3"><RuleBadges flags={rules.flags} /></div>

  {#if listing.notes}<p class="mt-3 whitespace-pre-line text-sm">{listing.notes}</p>{/if}

  <div class="mt-3 flex flex-wrap gap-2">
    <a href={`/bikes/finder/finds/${listing.id}/edit`} class="btn btn-secondary text-sm">
      <Pencil size={18} aria-hidden="true" /> Edit<span class="sr-only"> {title}</span>
    </a>
    {#if listing.bike}
      <a href={`/bikes/${listing.bike}`} class="btn btn-secondary text-sm">
        <Bike size={18} aria-hidden="true" /> View bike
      </a>
    {:else if isInPlay(listing.status) || listing.status === 'bought'}
      <form method="POST" action="/bikes/finder/finds?/addToBikes" use:enhance>
        <input type="hidden" name="id" value={listing.id} />
        <button type="submit" class="btn btn-primary text-sm">
          <Bike size={18} aria-hidden="true" /> Bought it — add to my bikes<span class="sr-only">: {title}</span>
        </button>
      </form>
    {/if}
    <DeleteConfirm
      confirmHref={`/bikes/finder/finds/${listing.id}/confirm-delete`}
      action={`/bikes/finder/finds/${listing.id}/confirm-delete`}
      label="Delete"
      title="Delete this find?"
      message={`“${title}” will be removed from your finds. A bike you already added from it is kept. This cannot be undone.`}
    />
  </div>
  {#if listing.found_on}
    <p class="mt-2 text-xs text-ink-muted">Found {listing.found_on.slice(0, 10)}</p>
  {/if}
</article>
