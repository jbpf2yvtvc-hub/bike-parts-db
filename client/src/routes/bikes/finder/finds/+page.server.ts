import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import { addListingToBikes } from '$lib/server/finder';
import { isInPlay, listingTotal, ruleCheck } from '$lib/finder-data';
import type { FinderListingRecord } from '$lib/types';

// Finder › My finds. Status filter and sort are a GET form (no-JS).
export const load: PageServerLoad = async (event) => {
  const user = requireUser(event);
  const pb = event.locals.pb;
  const status = event.url.searchParams.get('status') ?? '';
  const sort = event.url.searchParams.get('sort') === 'total' ? 'total' : 'date';

  const [rows, candidatesTotal] = await Promise.all([
    pb.collection('finder_listings').getFullList({
      filter: pb.filter('owner = {:owner}', { owner: user.id }),
      sort: '-found_on,-created',
      requestKey: null // no SDK auto-cancel inside Promise.all
    }),
    pb.collection('finder_candidates').getList(1, 1, { filter: pb.filter('owner = {:owner}', { owner: user.id }), requestKey: null })
  ]);
  const all = rows as unknown as FinderListingRecord[];

  // Default view is "in play"; "all" shows everything.
  let listings = all.filter((l) => (status === 'all' ? true : status ? l.status === status : isInPlay(l.status)));
  if (sort === 'total') {
    listings = [...listings].sort((a, b) => (listingTotal(a) ?? Infinity) - (listingTotal(b) ?? Infinity));
  }

  const inPlay = all.filter((l) => isInPlay(l.status));
  const totals = inPlay.map(listingTotal).filter((n): n is number => n != null && n > 0);
  return {
    listings,
    filters: { status, sort },
    candidatesTotal: candidatesTotal.totalItems,
    stats: {
      logged: all.length,
      inPlay: inPlay.length,
      fits: all.filter((l) => ruleCheck(l).verdict === 'ok').length,
      lowest: totals.length ? Math.min(...totals) : null
    }
  };
};

export const actions: Actions = {
  addToBikes: async (event) => {
    const user = requireUser(event);
    const pb = event.locals.pb;
    const id = String((await event.request.formData()).get('id') ?? '');
    let listing: FinderListingRecord;
    try {
      listing = (await pb.collection('finder_listings').getOne(id)) as unknown as FinderListingRecord;
    } catch {
      return fail(404, { error: 'That find no longer exists.' });
    }
    if (listing.owner !== user.id) return fail(404, { error: 'That find no longer exists.' });
    let bikeId: string;
    try {
      bikeId = await addListingToBikes(pb, listing, user.id);
    } catch {
      return fail(500, { error: 'Could not add this bike. Please try again.' });
    }
    throw redirect(303, `/bikes/${bikeId}`);
  }
};
