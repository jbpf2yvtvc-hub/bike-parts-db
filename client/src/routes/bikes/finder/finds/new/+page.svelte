<script lang="ts">
  import ListingForm from '$lib/components/finder/ListingForm.svelte';
  let { data, form } = $props();
</script>

<svelte:head><title>Log a find · Bike Parts DB</title></svelte:head>

<nav aria-label="Breadcrumb" class="mb-4 text-sm text-ink-muted">
  <a href="/bikes" class="text-accent underline">Bikes</a> / <a href="/bikes/finder" class="text-accent underline">Finder</a> /
  <a href="/bikes/finder/finds" class="text-accent underline">My finds</a> / Log a find
</nav>
<h1 class="mb-6 font-display text-3xl tracking-wide text-accent">Log a find</h1>

<ListingForm values={form?.values ?? data.values} errors={form?.errors ?? {}} candidates={data.candidates as any} submitLabel="Save find" />
