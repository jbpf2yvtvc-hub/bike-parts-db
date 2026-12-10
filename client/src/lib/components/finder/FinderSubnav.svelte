<script lang="ts">
  let {
    current,
    candidateCount = 0,
    findCount = 0
  }: { current: 'candidates' | 'finds'; candidateCount?: number; findCount?: number } = $props();

  const pill =
    'inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium';
</script>

<nav aria-label="Finder sections" class="mb-4 flex flex-wrap gap-2">
  <a
    href="/bikes/finder"
    class="{pill} {current === 'candidates' ? 'border-accent bg-surface-2 text-ink' : 'border-border text-ink-muted hover:text-ink'}"
    aria-current={current === 'candidates' ? 'page' : undefined}
  >
    Candidates <span class="rounded-full bg-surface-2 px-2 text-xs text-ink">{candidateCount}</span>
  </a>
  <a
    href="/bikes/finder/finds"
    class="{pill} {current === 'finds' ? 'border-accent bg-surface-2 text-ink' : 'border-border text-ink-muted hover:text-ink'}"
    aria-current={current === 'finds' ? 'page' : undefined}
  >
    My finds <span class="rounded-full bg-surface-2 px-2 text-xs text-ink">{findCount}</span>
  </a>
</nav>
