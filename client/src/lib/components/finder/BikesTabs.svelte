<script lang="ts">
  // Section tabs for Bikes: the Finder lives here instead of in the primary
  // nav, which is capped at five items (§4).
  let { current, inPlay = 0 }: { current: 'bikes' | 'finder'; inPlay?: number } = $props();

  const tab =
    'inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border-b-[3px] px-3 py-2 font-medium -mb-px';
</script>

<nav aria-label="Bikes sections" class="mb-4 flex gap-1 overflow-x-auto border-b border-border">
  <a
    href="/bikes"
    class="{tab} {current === 'bikes' ? 'border-accent text-accent' : 'border-transparent text-ink-muted hover:text-ink'}"
    aria-current={current === 'bikes' ? 'page' : undefined}
  >
    My bikes
  </a>
  <a
    href="/bikes/finder"
    class="{tab} {current === 'finder' ? 'border-accent text-accent' : 'border-transparent text-ink-muted hover:text-ink'}"
    aria-current={current === 'finder' ? 'page' : undefined}
    aria-keyshortcuts="g f"
  >
    Finder
    {#if inPlay > 0}
      <span class="rounded-full bg-surface-2 px-2 text-xs text-ink">{inPlay} in play</span>
    {/if}
  </a>
</nav>
