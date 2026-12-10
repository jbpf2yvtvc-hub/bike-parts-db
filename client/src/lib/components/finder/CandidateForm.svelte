<script lang="ts">
  import { enhance } from '$app/forms';
  import { MATERIALS, TIERS } from '$lib/finder-data';

  let {
    values = {},
    errors = {},
    submitLabel = 'Save'
  }: {
    values?: Record<string, any>;
    errors?: Record<string, string>;
    submitLabel?: string;
  } = $props();

  const input = 'mt-1 block w-full min-h-[44px] rounded-md border bg-surface-2 px-3 py-2 text-ink focus-visible:border-accent';
  const border = (k: string) => (errors[k] ? 'border-danger-fg' : 'border-border');
</script>

<form method="POST" use:enhance class="space-y-4">
  <div>
    <label for="brand" class="block font-medium">Brand <span class="text-danger-fg" aria-hidden="true">*</span></label>
    <input id="brand" name="brand" required value={values.brand ?? ''} autocomplete="off"
      aria-describedby={errors.brand ? 'brand-error' : undefined}
      aria-invalid={errors.brand ? 'true' : undefined} class="{input} {border('brand')}" />
    {#if errors.brand}<p id="brand-error" class="mt-1 text-sm text-danger-fg">{errors.brand}</p>{/if}
  </div>
  <div>
    <label for="models" class="block font-medium">Models / trims <span class="text-danger-fg" aria-hidden="true">*</span></label>
    <input id="models" name="models" required value={values.models ?? ''} autocomplete="off"
      aria-describedby={errors.models ? 'models-hint models-error' : 'models-hint'}
      aria-invalid={errors.models ? 'true' : undefined} class="{input} {border('models')}" />
    <p id="models-hint" class="mt-1 text-sm text-ink-muted">
      Separate with commas, e.g. “Apex, Axis, Ascent EX”. Each model gets its own search link.
    </p>
    {#if errors.models}<p id="models-error" class="mt-1 text-sm text-danger-fg">{errors.models}</p>{/if}
  </div>
  <div class="grid gap-4 sm:grid-cols-3">
    <div>
      <label for="years" class="block font-medium">Years</label>
      <input id="years" name="years" value={values.years ?? ''} aria-describedby="years-hint" class="{input} border-border" />
      <p id="years-hint" class="mt-1 text-sm text-ink-muted">e.g. 1993–1997</p>
    </div>
    <div>
      <label for="material" class="block font-medium">Frame material</label>
      <select id="material" name="material" class="{input} border-border">
        <option value="">Not sure</option>
        {#each MATERIALS as m (m.value)}
          <option value={m.value} selected={values.material === m.value}>{m.label}</option>
        {/each}
      </select>
    </div>
    <div>
      <label for="tier" class="block font-medium">Price tier</label>
      <select id="tier" name="tier" class="{input} border-border">
        <option value="">—</option>
        {#each TIERS as t (t.value)}
          <option value={t.value} selected={values.tier === t.value}>{t.label}</option>
        {/each}
      </select>
    </div>
  </div>
  <div>
    <label for="notes" class="block font-medium">Notes</label>
    <textarea id="notes" name="notes" rows="3" class="{input} border-border">{values.notes ?? ''}</textarea>
  </div>
  <label class="flex min-h-[44px] items-center gap-3">
    <input type="checkbox" name="starred" checked={!!values.starred} class="h-5 w-5 rounded border-border bg-surface-2" />
    <span class="font-medium">Add to my shortlist (starred)</span>
  </label>
  <div class="pt-2">
    <button type="submit" class="btn btn-primary w-full sm:w-auto sm:px-8">{submitLabel}</button>
  </div>
</form>
