<script lang="ts">
  import CandidateForm from '$lib/components/finder/CandidateForm.svelte';
  import DeleteConfirm from '$lib/components/DeleteConfirm.svelte';
  let { data, form } = $props();
  const c = $derived(data.candidate);
</script>

<svelte:head><title>Edit {c.brand} · Bike Parts DB</title></svelte:head>

<nav aria-label="Breadcrumb" class="mb-4 text-sm text-ink-muted">
  <a href="/bikes" class="text-accent underline">Bikes</a> / <a href="/bikes/finder" class="text-accent underline">Finder</a> / Edit candidate
</nav>
<h1 class="mb-6 font-condensed text-2xl font-bold heading-cased">Edit {c.brand}</h1>

<CandidateForm values={form?.values ?? c} errors={form?.errors ?? {}} submitLabel="Save changes" />

<div class="mt-8 border-t border-border pt-6">
  <DeleteConfirm
    confirmHref={`/bikes/finder/candidates/${c.id}/confirm-delete`}
    action={`/bikes/finder/candidates/${c.id}/confirm-delete`}
    label="Delete candidate"
    title="Delete this candidate?"
    message="Finds you logged against it are kept; they just won’t be linked to it any more. This cannot be undone."
  />
</div>
