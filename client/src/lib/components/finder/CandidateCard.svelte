<script lang="ts">
  import { enhance } from '$app/forms';
  import { Star, Plus, Pencil, ExternalLink } from '@lucide/svelte';
  import { MATERIALS, TIERS, labelOf, qualifies, searchLinks } from '$lib/finder-data';
  import type { FinderCandidateRecord } from '$lib/types';

  // `qs` is the current filter query, carried through the no-JS star POST so
  // the list comes back with the same filters applied.
  let { candidate, qs = '' }: { candidate: FinderCandidateRecord; qs?: string } = $props();

  const q = $derived(qualifies(candidate));
  const links = $derived(searchLinks(candidate.brand, candidate.models));
  const caption = $derived(
    [labelOf(MATERIALS, candidate.material), labelOf(TIERS, candidate.tier), candidate.years]
      .filter(Boolean)
      .join(' · ')
  );
  const qCls = $derived(
    q.kind === 'steel'
      ? 'text-donate border-donate/40'
      : q.kind === 'brand' || q.kind === 'later'
        ? 'text-unknown border-unknown/40'
        : 'text-for-sale border-for-sale/40'
  );
  const headingId = $derived(`cand-${candidate.id}`);
  const link = 'inline-flex min-h-[24px] items-center gap-1 text-accent underline';
</script>

<article class="rounded-lg border border-border bg-surface p-4" aria-labelledby={headingId}>
  <div class="flex flex-wrap items-start justify-between gap-2">
    <div>
      {#if caption}<p class="text-xs uppercase tracking-wide text-ink-muted">{caption}</p>{/if}
      <h3 id={headingId} class="font-condensed text-lg font-semibold text-ink heading-cased">{candidate.brand}</h3>
      <p class="text-ink">{candidate.models}</p>
    </div>
    <span class="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium {qCls}">
      {q.label}
    </span>
  </div>
  {#if candidate.notes}<p class="mt-2 text-sm text-ink-muted">{candidate.notes}</p>{/if}

  <dl class="mt-3 grid gap-1.5 border-t border-border pt-3 text-sm">
    <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <dt class="min-w-[5.5rem] text-ink-muted">eBay</dt>
      <dd class="m-0">
        <a href={links.ebay} target="_blank" rel="noopener" class={link}>
          {links.terms.length > 1 ? `All ${links.terms.length} models` : links.terms[0]}
          <ExternalLink size={12} aria-hidden="true" /><span class="sr-only">(opens in a new tab)</span>
        </a>
      </dd>
    </div>
    <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <dt class="min-w-[5.5rem] text-ink-muted">Marketplace</dt>
      <dd class="m-0 flex flex-wrap gap-x-3 gap-y-1">
        {#each links.marketplace as m (m.term)}
          <a href={m.href} target="_blank" rel="noopener" class={link}>
            {m.term}<ExternalLink size={12} aria-hidden="true" /><span class="sr-only">(opens in a new tab)</span>
          </a>
        {/each}
      </dd>
    </div>
    <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <dt class="min-w-[5.5rem] text-ink-muted">Specs</dt>
      <dd class="m-0 flex flex-wrap gap-x-3 gap-y-1">
        <a href={links.bikepedia} target="_blank" rel="noopener" class={link}>
          Bikepedia<ExternalLink size={12} aria-hidden="true" /><span class="sr-only">(opens in a new tab)</span>
        </a>
        <a href={links.bluebook} target="_blank" rel="noopener" class={link}>
          Blue Book<ExternalLink size={12} aria-hidden="true" /><span class="sr-only">(opens in a new tab)</span>
        </a>
      </dd>
    </div>
  </dl>

  <div class="mt-3 flex flex-wrap gap-2">
    <form method="POST" action={`/bikes/finder?/star${qs ? '&' + qs : ''}`} use:enhance>
      <input type="hidden" name="id" value={candidate.id} />
      <input type="hidden" name="starred" value={candidate.starred ? '' : 'on'} />
      <button
        type="submit"
        class="btn btn-secondary text-sm {candidate.starred ? 'border-accent text-accent' : ''}"
        aria-pressed={candidate.starred ? 'true' : 'false'}
      >
        <Star size={18} aria-hidden="true" fill={candidate.starred ? 'currentColor' : 'none'} />
        {candidate.starred ? 'Starred' : 'Star'}<span class="sr-only"> {candidate.brand} {candidate.models}</span>
      </button>
    </form>
    <a href={`/bikes/finder/finds/new?candidate=${candidate.id}`} class="btn btn-secondary text-sm">
      <Plus size={18} aria-hidden="true" /> Log a find<span class="sr-only"> for {candidate.brand}</span>
    </a>
    <a href={`/bikes/finder/candidates/${candidate.id}/edit`} class="btn btn-secondary text-sm">
      <Pencil size={18} aria-hidden="true" /> Edit<span class="sr-only"> {candidate.brand} {candidate.models}</span>
    </a>
  </div>
</article>
