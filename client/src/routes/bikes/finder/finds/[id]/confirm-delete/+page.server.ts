import type { Actions, PageServerLoad } from './$types';
import { error, fail, redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import type { FinderListingRecord } from '$lib/types';

export const load: PageServerLoad = async (event) => {
  const user = requireUser(event);
  try {
    const listing = (await event.locals.pb.collection('finder_listings').getOne(event.params.id)) as unknown as FinderListingRecord;
    if (listing.owner === user.id) return { listing };
  } catch {
    // fall through
  }
  throw error(404, 'Find not found');
};

// Shared by the no-JS confirm page and the dialog (§6.4).
export const actions: Actions = {
  default: async (event) => {
    const user = requireUser(event);
    const pb = event.locals.pb;
    let owned = false;
    try {
      owned = (await pb.collection('finder_listings').getOne(event.params.id)).owner === user.id;
    } catch {
      owned = false;
    }
    if (!owned) throw redirect(303, '/bikes/finder/finds');
    try {
      await pb.collection('finder_listings').delete(event.params.id);
    } catch {
      return fail(400, { error: 'Could not delete this find.' });
    }
    throw redirect(303, '/bikes/finder/finds');
  }
};
