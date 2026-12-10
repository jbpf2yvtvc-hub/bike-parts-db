<script lang="ts">
  import { Eye, MessageCircle, CalendarClock, CircleCheck, Ban, CircleX } from '@lucide/svelte';
  import type { FinderStatus } from '$lib/types';

  let { status }: { status: FinderStatus } = $props();

  // Meaning conveyed by icon + text + color, never color alone (§3).
  const META: Record<FinderStatus, { label: string; icon: any; cls: string }> = {
    watching: { label: 'Watching', icon: Eye, cls: 'text-donate border-donate/40' },
    contacted: { label: 'Contacted', icon: MessageCircle, cls: 'text-unknown border-unknown/40' },
    test_ride: { label: 'Test ride set', icon: CalendarClock, cls: 'text-for-sale border-for-sale/40' },
    bought: { label: 'Bought', icon: CircleCheck, cls: 'text-keep border-keep/40' },
    passed: { label: 'Passed', icon: Ban, cls: 'text-ink-muted border-border' },
    gone: { label: 'Sold / gone', icon: CircleX, cls: 'text-ink-muted border-border' }
  };
  const meta = $derived(META[status] ?? META.watching);
</script>

<span class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium {meta.cls}">
  <meta.icon size={14} aria-hidden="true" />
  {meta.label}
</span>
