import type { Actions, PageServerLoad } from './$types';
import { error, fail, redirect } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import { getOwnedCandidate, parseCandidateForm } from '$lib/server/finder';

export const load: PageServerLoad = async (event) => {
  const user = requireUser(event);
  const candidate = await getOwnedCandidate(event.locals.pb, event.params.id, user.id);
  if (!candidate) throw error(404, 'Candidate not found');
  return { candidate };
};

export const actions: Actions = {
  default: async (event) => {
    const user = requireUser(event);
    const candidate = await getOwnedCandidate(event.locals.pb, event.params.id, user.id);
    if (!candidate) throw error(404, 'Candidate not found');
    const parsed = parseCandidateForm(await event.request.formData());
    if (!parsed.ok) return fail(400, { errors: parsed.errors, values: parsed.values });
    await event.locals.pb.collection('finder_candidates').update(candidate.id, parsed.record!);
    throw redirect(303, '/bikes/finder');
  }
};
