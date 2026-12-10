import type { PageServerLoad } from './$types';
import { requireUser } from '$lib/server/auth';
import type { BikeRecord } from '$lib/types';

export const load: PageServerLoad = async (event) => {
  const user = requireUser(event);
  const pb = event.locals.pb;
  const [bikes, inPlay] = await Promise.all([
    pb.collection('bikes').getFullList({ filter: `owner = '${user.id}'`, sort: '-is_active,name', requestKey: null }),
    // Finder badge on the tab: listings still being watched/contacted/test-ridden.
    pb.collection('finder_listings').getList(1, 1, {
      filter: pb.filter("owner = {:owner} && (status = 'watching' || status = 'contacted' || status = 'test_ride')", {
        owner: user.id
      }),
      requestKey: null // no SDK auto-cancel inside Promise.all
    }).catch(() => ({ totalItems: 0 })) // Finder tables not migrated yet: still show bikes
  ]);
  return { bikes: bikes as unknown as BikeRecord[], finderInPlay: inPlay.totalItems };
};
