<script lang="ts">
  import { CircleCheck, TriangleAlert, CircleX } from '@lucide/svelte';
  import type { RuleFlag } from '$lib/finder-data';

  let { flags, label = 'Fits your rules' }: { flags: RuleFlag[]; label?: string } = $props();

  // Icon + text + color for each check (§3: never color alone).
  const META = {
    ok: { icon: CircleCheck, cls: 'text-keep border-keep/40', sr: 'OK' },
    warn: { icon: TriangleAlert, cls: 'text-for-sale border-for-sale/40', sr: 'Check' },
    bad: { icon: CircleX, cls: 'text-danger-fg border-danger-fg/40', sr: 'Fails' }
  } as const;
</script>

<ul class="flex list-none flex-wrap gap-1.5 p-0" aria-label={label}>
  {#each flags as f, i (i)}
    {@const m = META[f.level]}
    <li class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium {m.cls}">
      <m.icon size={14} aria-hidden="true" />
      <span class="sr-only">{m.sr}:</span>
      {f.label}
    </li>
  {/each}
</ul>
