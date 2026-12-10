<script lang="ts">
  import CandidateForm from '$lib/components/finder/CandidateForm.svelte';
  let { form } = $props();
</script>

<svelte:head><title>Add candidate · Bike Parts DB</title></svelte:head>

<nav aria-label="Breadcrumb" class="mb-4 text-sm text-ink-muted">
  <a href="/bikes" class="text-accent underline">Bikes</a> / <a href="/bikes/finder" class="text-accent underline">Finder</a> / Add candidate
</nav>
<h1 class="mb-6 font-display text-3xl tracking-wide text-accent">Add a candidate</h1>

<CandidateForm values={form?.values ?? {}} errors={form?.errors ?? {}} submitLabel="Add candidate" />
