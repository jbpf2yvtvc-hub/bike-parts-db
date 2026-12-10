<script lang="ts">
  import { enhance } from '$app/forms';
  import RuleBadges from './RuleBadges.svelte';
  import {
    BRAKES,
    CONDITIONS,
    MATERIALS,
    SITES,
    STATUSES,
    WHEELS,
    ruleCheck
  } from '$lib/finder-data';
  import type { FinderCandidateRecord, FinderListingRecord } from '$lib/types';

  let {
    values = {},
    errors = {},
    candidates = [],
    submitLabel = 'Save'
  }: {
    values?: Record<string, any>;
    errors?: Record<string, string>;
    candidates?: Pick<FinderCandidateRecord, 'id' | 'brand' | 'models' | 'material'>[];
    submitLabel?: string;
  } = $props();

  const input = 'mt-1 block w-full min-h-[44px] rounded-md border bg-surface-2 px-3 py-2 text-ink focus-visible:border-accent';
  const border = (k: string) => (errors[k] ? 'border-danger-fg' : 'border-border');
  const describe = (k: string, hint = false) =>
    [hint ? `${k}-hint` : '', errors[k] ? `${k}-error` : ''].filter(Boolean).join(' ') || undefined;

  // Live rule check. Without JS it reflects the last values the server saw.
  type Live = Partial<FinderListingRecord>;
  const toLive = (v: Record<string, any>): Live => ({
    brand: v.brand ?? '',
    year: v.year === '' || v.year == null ? null : Number(v.year),
    material: v.material ?? '',
    rear_speeds: v.rear_speeds === '' || v.rear_speeds == null ? null : Number(v.rear_speeds),
    brakes: v.brakes ?? '',
    wheel_size: v.wheel_size ?? ''
  });
  let live = $state<Live | null>(null);
  const check = $derived(ruleCheck(live ?? toLive(values)));

  function onInput(e: Event) {
    const formEl = e.currentTarget as HTMLFormElement;
    const target = e.target as HTMLInputElement | HTMLSelectElement;
    // Picking a candidate fills brand and material when they're still empty.
    if (target.name === 'candidate' && target.value) {
      const c = candidates.find((x) => x.id === target.value);
      const brand = formEl.elements.namedItem('brand') as HTMLInputElement;
      const mat = formEl.elements.namedItem('material') as HTMLSelectElement;
      if (c && brand && !brand.value) brand.value = c.brand;
      if (c && mat && !mat.value && c.material) mat.value = c.material;
    }
    live = toLive(Object.fromEntries(new FormData(formEl)));
  }

  const legend = 'px-1.5 font-display text-sm font-semibold uppercase tracking-wide text-accent';
  const fieldset = 'mb-4 rounded-lg border border-border bg-surface px-4 pb-1 pt-3';
</script>

<form method="POST" use:enhance oninput={onInput} class="max-w-xl">
  <fieldset class={fieldset}>
    <legend class={legend}>Listing</legend>
    <div class="mb-4">
      <label for="url" class="block font-medium">Link to listing</label>
      <input id="url" name="url" type="url" inputmode="url" autocomplete="url" value={values.url ?? ''}
        aria-describedby={describe('url')} aria-invalid={errors.url ? 'true' : undefined}
        class="{input} {border('url')}" />
      {#if errors.url}<p id="url-error" class="mt-1 text-sm text-danger-fg">{errors.url}</p>{/if}
    </div>
    <div class="grid gap-x-4 sm:grid-cols-2">
      <div class="mb-4">
        <label for="site" class="block font-medium">Where it’s listed</label>
        <input id="site" name="site" list="finder-sites" value={values.site ?? ''} autocomplete="off" class="{input} border-border" />
        <datalist id="finder-sites">
          {#each SITES as s (s)}<option value={s}></option>{/each}
        </datalist>
      </div>
      <div class="mb-4">
        <label for="location" class="block font-medium">Location</label>
        <input id="location" name="location" value={values.location ?? ''} autocomplete="off" class="{input} border-border" />
      </div>
    </div>
  </fieldset>

  <fieldset class={fieldset}>
    <legend class={legend}>The bike</legend>
    {#if candidates.length}
      <div class="mb-4">
        <label for="candidate" class="block font-medium">Matches a candidate</label>
        <select id="candidate" name="candidate" aria-describedby="candidate-hint" class="{input} border-border">
          <option value="">None</option>
          {#each candidates as c (c.id)}
            <option value={c.id} selected={values.candidate === c.id}>{c.brand} · {c.models}</option>
          {/each}
        </select>
        <p id="candidate-hint" class="mt-1 text-sm text-ink-muted">Optional. Fills in brand and frame material when they’re empty.</p>
      </div>
    {/if}
    <div class="grid gap-x-4 sm:grid-cols-2">
      <div class="mb-4">
        <label for="brand" class="block font-medium">Brand <span class="text-danger-fg" aria-hidden="true">*</span></label>
        <input id="brand" name="brand" required value={values.brand ?? ''} autocomplete="off"
          aria-describedby={describe('brand')} aria-invalid={errors.brand ? 'true' : undefined}
          class="{input} {border('brand')}" />
        {#if errors.brand}<p id="brand-error" class="mt-1 text-sm text-danger-fg">{errors.brand}</p>{/if}
      </div>
      <div class="mb-4">
        <label for="model" class="block font-medium">Model / trim</label>
        <input id="model" name="model" value={values.model ?? ''} autocomplete="off" class="{input} border-border" />
      </div>
      <div class="mb-4">
        <label for="year" class="block font-medium">Year</label>
        <input id="year" name="year" type="number" inputmode="numeric" step="1" value={values.year ?? ''}
          aria-describedby={describe('year')} aria-invalid={errors.year ? 'true' : undefined}
          class="{input} {border('year')}" />
        {#if errors.year}<p id="year-error" class="mt-1 text-sm text-danger-fg">{errors.year}</p>{/if}
      </div>
      <div class="mb-4">
        <label for="frame_size" class="block font-medium">Frame size</label>
        <input id="frame_size" name="frame_size" value={values.frame_size ?? ''} aria-describedby="frame_size-hint" class="{input} border-border" />
        <p id="frame_size-hint" class="mt-1 text-sm text-ink-muted">As the seller lists it, e.g. 18 in or M.</p>
      </div>
      <div class="mb-4">
        <label for="material" class="block font-medium">Frame material</label>
        <select id="material" name="material" class="{input} border-border">
          <option value="">Not sure</option>
          {#each MATERIALS as m (m.value)}<option value={m.value} selected={values.material === m.value}>{m.label}</option>{/each}
        </select>
      </div>
      <div class="mb-4">
        <label for="rear_speeds" class="block font-medium">Rear cogs</label>
        <input id="rear_speeds" name="rear_speeds" type="number" inputmode="numeric" step="1" min="1" max="13" value={values.rear_speeds ?? ''}
          aria-describedby={describe('rear_speeds')} aria-invalid={errors.rear_speeds ? 'true' : undefined}
          class="{input} {border('rear_speeds')}" />
        {#if errors.rear_speeds}<p id="rear_speeds-error" class="mt-1 text-sm text-danger-fg">{errors.rear_speeds}</p>{/if}
      </div>
      <div class="mb-4">
        <label for="brakes" class="block font-medium">Brakes</label>
        <select id="brakes" name="brakes" class="{input} border-border">
          <option value="">Not sure</option>
          {#each BRAKES as b (b.value)}<option value={b.value} selected={values.brakes === b.value}>{b.label}</option>{/each}
        </select>
      </div>
      <div class="mb-4">
        <label for="wheel_size" class="block font-medium">Wheel size</label>
        <select id="wheel_size" name="wheel_size" class="{input} border-border">
          <option value="">Not sure</option>
          {#each WHEELS as w (w.value)}<option value={w.value} selected={(values.wheel_size ?? '26') === w.value}>{w.label}</option>{/each}
        </select>
      </div>
    </div>
  </fieldset>

  <div class="mb-4 rounded-lg border border-border bg-surface-2 px-4 py-3" role="status" aria-live="polite">
    <p class="mb-2 font-medium">
      {check.verdict === 'ok' ? 'Fits your rules' : check.verdict === 'bad' ? 'Doesn’t fit your rules' : 'Fits so far — some details missing'}
    </p>
    <RuleBadges flags={check.flags} label="Rule check" />
  </div>

  <fieldset class={fieldset}>
    <legend class={legend}>Price &amp; tracking</legend>
    <div class="grid gap-x-4 sm:grid-cols-2">
      <div class="mb-4">
        <label for="price" class="block font-medium">Asking price ($)</label>
        <input id="price" name="price" type="number" inputmode="decimal" step="any" min="0" value={values.price ?? ''}
          aria-describedby={describe('price')} aria-invalid={errors.price ? 'true' : undefined}
          class="{input} {border('price')}" />
        {#if errors.price}<p id="price-error" class="mt-1 text-sm text-danger-fg">{errors.price}</p>{/if}
      </div>
      <div class="mb-4">
        <label for="shipping" class="block font-medium">Shipping or travel ($)</label>
        <input id="shipping" name="shipping" type="number" inputmode="decimal" step="any" min="0" value={values.shipping ?? ''}
          aria-describedby={describe('shipping')} aria-invalid={errors.shipping ? 'true' : undefined}
          class="{input} {border('shipping')}" />
        {#if errors.shipping}<p id="shipping-error" class="mt-1 text-sm text-danger-fg">{errors.shipping}</p>{/if}
      </div>
      <div class="mb-4">
        <label for="condition" class="block font-medium">Condition</label>
        <select id="condition" name="condition" class="{input} border-border">
          <option value="">Not sure</option>
          {#each CONDITIONS as c (c.value)}<option value={c.value} selected={values.condition === c.value}>{c.label}</option>{/each}
        </select>
      </div>
      <div class="mb-4">
        <label for="status" class="block font-medium">Status</label>
        <select id="status" name="status" class="{input} border-border">
          {#each STATUSES as s (s.value)}<option value={s.value} selected={(values.status ?? 'watching') === s.value}>{s.label}</option>{/each}
        </select>
      </div>
      <div class="mb-4">
        <label for="found_on" class="block font-medium">Date found</label>
        <input id="found_on" name="found_on" type="date" value={values.found_on ?? ''}
          aria-describedby={describe('found_on')} aria-invalid={errors.found_on ? 'true' : undefined}
          class="{input} {border('found_on')}" />
        {#if errors.found_on}<p id="found_on-error" class="mt-1 text-sm text-danger-fg">{errors.found_on}</p>{/if}
      </div>
    </div>
    <div class="mb-4">
      <label for="notes" class="block font-medium">Notes</label>
      <textarea id="notes" name="notes" rows="3" class="{input} border-border">{values.notes ?? ''}</textarea>
    </div>
  </fieldset>

  <div class="flex flex-wrap gap-3">
    <button type="submit" class="btn btn-primary w-full sm:w-auto sm:px-8">{submitLabel}</button>
    <a href="/bikes/finder/finds" class="btn btn-secondary w-full sm:w-auto">Cancel</a>
  </div>
</form>
