<script lang="ts">
  import ListingForm from '$lib/components/finder/ListingForm.svelte';
  import DeleteConfirm from '$lib/components/DeleteConfirm.svelte';
  import { listingTitle } from '$lib/finder-data';
  let { data, form } = $props();
  const title = $derived(listingTitle(data.listing) || data.listing.brand);
</script>

<svelte:head><title>Edit {title} · Bike Parts DB</title></svelte:head>

<nav aria-label="Breadcrumb" class="mb-4 text-sm text-ink-muted">
  <a href="/bikes" class="text-accent underline">Bikes</a> / <a href="/bikes/finder" class="text-accent underline">Finder</a> /
  <a href="/bikes/finder/finds" class="text-accent underline">My finds</a> / Edit
</nav>
<h1 class="mb-6 font-condensed text-2xl font-bold heading-cased">Edit {title}</h1>

<ListingForm values={form?.values ?? data.values} errors={form?.errors ?? {}} candidates={data.candidates as any} submitLabel="Save changes" />

<div class="mt-8 border-t border-border pt-6">
  <DeleteConfirm
    confirmHref={`/bikes/finder/finds/${data.listing.id}/confirm-delete`}
    action={`/bikes/finder/finds/${data.listing.id}/confirm-delete`}
    label="Delete find"
    title="Delete this find?"
    message="It will be removed from your finds. A bike you already added from it is kept. This cannot be undone."
  />
</div>
