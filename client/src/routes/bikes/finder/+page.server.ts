import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import { getOwnedCandidate, importStarterCandidates } from '$lib/server/finder';
import { qualifies } from '$lib/finder-data';
import type { FinderCandidateRecord } from '$lib/types';

// Bikes › Finder: the user's candidate list. Filters are a GET form (no-JS).
export const load: PageServerLoad = async (event) => {
  const user = requireUser(event);
  const pb = event.locals.pb;
  const sp = event.url.searchParams;
  const filters = {
    q: (sp.get('q') ?? '').trim(),
    material: sp.get('material') ?? '',
    fits: sp.get('fits') ?? '',
    starred: sp.get('starred') ?? ''
  };

  // requestKey: null — the PocketBase SDK otherwise auto-cancels a request
  // when another one to the same collection starts, which breaks Promise.all.
  const [all, findsTotal, inPlay] = await Promise.all([
    pb.collection('finder_candidates').getFullList({
      filter: pb.filter('owner = {:owner}', { owner: user.id }),
      sort: '-starred,brand,models',
      requestKey: null
    }),
    pb.collection('finder_listings').getList(1, 1, {
      filter: pb.filter('owner = {:owner}', { owner: user.id }),
      requestKey: null
    }),
    pb.collection('finder_listings').getList(1, 1, {
      filter: pb.filter("owner = {:owner} && (status = 'watching' || status = 'contacted' || status = 'test_ride')", {
        owner: user.id
      }),
      requestKey: null
    })
  ]);
  const candidates = all as unknown as FinderCandidateRecord[];

  // The list is small (tens of rows), so filter here rather than in PocketBase.
  const q = filters.q.toLowerCase();
  const shown = candidates.filter((c) => {
    if (filters.material && c.material !== filters.material) return false;
    if (filters.starred && !c.starred) return false;
    if (filters.fits) {
      const kind = qualifies(c).kind;
      if (filters.fits === 'aluminum' ? kind !== 'brand' && kind !== 'later' : kind !== filters.fits) return false;
    }
    if (q && !`${c.brand} ${c.models} ${c.notes ?? ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return {
    candidates: shown,
    total: candidates.length,
    filters,
    findsTotal: findsTotal.totalItems,
    inPlay: inPlay.totalItems
  };
};

export const actions: Actions = {
  star: async (event) => {
    const user = requireUser(event);
    const form = await event.request.formData();
    const c = await getOwnedCandidate(event.locals.pb, String(form.get('id') ?? ''), user.id);
    if (!c) return fail(404, { error: 'That candidate no longer exists.' });
    await event.locals.pb.collection('finder_candidates').update(c.id, { starred: form.get('starred') === 'on' });
    return { starred: c.id };
  },
  importStarter: async (event) => {
    const user = requireUser(event);
    try {
      const added = await importStarterCandidates(event.locals.pb, user.id);
      return { imported: added };
    } catch {
      return fail(500, { error: 'Could not add the starter list. Please try again.' });
    }
  }
};
