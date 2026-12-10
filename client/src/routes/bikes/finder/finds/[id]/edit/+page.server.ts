import type { Actions, PageServerLoad } from './$types';
import { error, fail, redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import { checkListingLinks, listingToValues, parseListingForm } from '$lib/server/finder';
import type { FinderListingRecord } from '$lib/types';

async function getOwnedListing(event: { locals: App.Locals; params: { id: string } }, ownerId: string) {
  try {
    const l = (await event.locals.pb.collection('finder_listings').getOne(event.params.id)) as unknown as FinderListingRecord;
    if (l.owner === ownerId) return l;
  } catch {
    // fall through
  }
  throw error(404, 'Find not found');
}

export const load: PageServerLoad = async (event) => {
  const user = requireUser(event);
  const pb = event.locals.pb;
  const listing = await getOwnedListing(event, user.id);
  const candidates = await pb.collection('finder_candidates').getFullList({
    filter: pb.filter('owner = {:owner}', { owner: user.id }),
    sort: 'brand,models',
    fields: 'id,brand,models,material'
  });
  return { listing, values: listingToValues(listing), candidates };
};

export const actions: Actions = {
  default: async (event) => {
    const user = requireUser(event);
    const listing = await getOwnedListing(event, user.id);
    const parsed = parseListingForm(await event.request.formData());
    if (!parsed.ok) return fail(400, { errors: parsed.errors, values: parsed.values });
    const record = await checkListingLinks(event.locals.pb, parsed.record!, user.id);
    await event.locals.pb.collection('finder_listings').update(listing.id, record);
    throw redirect(303, '/bikes/finder/finds?status=all');
  }
};
