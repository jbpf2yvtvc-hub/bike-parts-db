import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import { checkListingLinks, getOwnedCandidate, parseListingForm } from '$lib/server/finder';

async function candidateOptions(event: { locals: App.Locals }, ownerId: string) {
  const pb = event.locals.pb;
  return pb.collection('finder_candidates').getFullList({
    filter: pb.filter('owner = {:owner}', { owner: ownerId }),
    sort: 'brand,models',
    fields: 'id,brand,models,material'
  });
}

export const load: PageServerLoad = async (event) => {
  const user = requireUser(event);
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const values: Record<string, any> = { status: 'watching', wheel_size: '26', found_on: today };

  // "Log a find" from a candidate card pre-fills brand and material.
  const fromCandidate = await getOwnedCandidate(event.locals.pb, event.url.searchParams.get('candidate') ?? '', user.id);
  if (fromCandidate) {
    values.candidate = fromCandidate.id;
    values.brand = fromCandidate.brand;
    values.material = fromCandidate.material ?? '';
  }
  return { values, candidates: await candidateOptions(event, user.id) };
};

export const actions: Actions = {
  default: async (event) => {
    const user = requireUser(event);
    const parsed = parseListingForm(await event.request.formData());
    if (!parsed.ok) return fail(400, { errors: parsed.errors, values: parsed.values });
    const record = await checkListingLinks(event.locals.pb, parsed.record!, user.id);
    await event.locals.pb.collection('finder_listings').create({ ...record, owner: user.id });
    throw redirect(303, '/bikes/finder/finds');
  }
};
