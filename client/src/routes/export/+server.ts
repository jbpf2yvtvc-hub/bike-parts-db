import type { RequestHandler } from './$types';
import { requireUser } from '$lib/server/auth';
import { buildExportZip } from '$lib/export';
import type { BikeRecord, FinderCandidateRecord, FinderListingRecord, PartRecord } from '$lib/types';

// CSV export (§6.3): streams parts.csv + bikes.csv in a zip as an attachment.
export const GET: RequestHandler = async (event) => {
  const user = requireUser(event);
  const pb = event.locals.pb;
  const owner = `owner = '${user.id}'`;

  const [parts, bikes, candidates, listings] = await Promise.all([
    pb.collection('parts').getFullList({ filter: owner, sort: 'type_id', expand: 'bikes' }),
    pb.collection('bikes').getFullList({ filter: owner, sort: 'name' }),
    pb.collection('finder_candidates').getFullList({ filter: owner, sort: 'brand,models', requestKey: null }).catch(() => []),
    pb.collection('finder_listings').getFullList({ filter: owner, sort: '-found_on', expand: 'candidate,bike', requestKey: null }).catch(() => [])
  ]);

  const zip = await buildExportZip(
    parts as unknown as PartRecord[],
    bikes as unknown as BikeRecord[],
    {
      candidates: candidates as unknown as FinderCandidateRecord[],
      listings: listings as unknown as FinderListingRecord[]
    }
  );

  const date = new Date().toISOString().slice(0, 10);
  return new Response(zip as unknown as BodyInit, {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="bike-parts-db-export-${date}.zip"`
    }
  });
};
