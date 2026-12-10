import type { Actions, PageServerLoad } from './$types';
import { error, fail, redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import { getOwnedCandidate } from '$lib/server/finder';

export const load: PageServerLoad = async (event) => {
  const user = requireUser(event);
  const candidate = await getOwnedCandidate(event.locals.pb, event.params.id, user.id);
  if (!candidate) throw error(404, 'Candidate not found');
  const linked = (
    await event.locals.pb.collection('finder_listings').getList(1, 1, {
      filter: event.locals.pb.filter('owner = {:owner} && candidate = {:id}', { owner: user.id, id: candidate.id })
    })
  ).totalItems;
  return { candidate, linked };
};

// Shared by the no-JS confirm page and the dialog (§6.4). Finds are kept and
// just unlinked, the same way deleting a bike keeps its parts.
export const actions: Actions = {
  default: async (event) => {
    const user = requireUser(event);
    const pb = event.locals.pb;
    const candidate = await getOwnedCandidate(pb, event.params.id, user.id);
    if (!candidate) throw redirect(303, '/bikes/finder');
    try {
      const linked = await pb.collection('finder_listings').getFullList({
        filter: pb.filter('owner = {:owner} && candidate = {:id}', { owner: user.id, id: candidate.id }),
        fields: 'id'
      });
      for (const l of linked) await pb.collection('finder_listings').update(l.id, { candidate: '' });
      await pb.collection('finder_candidates').delete(candidate.id);
    } catch {
      return fail(400, { error: 'Could not delete this candidate.' });
    }
    throw redirect(303, '/bikes/finder');
  }
};
