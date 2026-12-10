/** Bike Finder (§13) server helpers — SERVER ONLY. */
import type PocketBase from 'pocketbase';
import {
  BRAKES,
  CONDITIONS,
  MATERIALS,
  STARTER_CANDIDATES,
  STATUSES,
  TIERS,
  WHEELS,
  listingTitle
} from '$lib/finder-data';
import type { FinderCandidateRecord, FinderListingRecord } from '$lib/types';

const str = (form: FormData, k: string) => String(form.get(k) ?? '').trim();
const oneOf = <T extends string>(list: { value: T }[], v: string): T | '' =>
  (list.find((x) => x.value === v)?.value ?? '') as T | '';

function num(v: string, { int = false } = {}): number | null | 'bad' {
  if (v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return 'bad';
  if (int && !Number.isInteger(n)) return 'bad';
  return n;
}

export interface Parsed {
  ok: boolean;
  values: Record<string, any>;
  errors?: Record<string, string>;
  record?: Record<string, any>;
}

// ---- Candidates -----------------------------------------------------------

export function parseCandidateForm(form: FormData): Parsed {
  const values = {
    brand: str(form, 'brand'),
    models: str(form, 'models'),
    years: str(form, 'years'),
    material: str(form, 'material'),
    tier: str(form, 'tier'),
    notes: str(form, 'notes'),
    starred: form.has('starred')
  };
  const errors: Record<string, string> = {};
  if (!values.brand) errors.brand = 'A brand is required.';
  if (!values.models) errors.models = 'List at least one model, separated by commas.';
  if (Object.keys(errors).length) return { ok: false, values, errors };
  return {
    ok: true,
    values,
    record: {
      brand: values.brand,
      models: values.models,
      years: values.years,
      material: oneOf(MATERIALS, values.material),
      tier: oneOf(TIERS, values.tier),
      notes: values.notes,
      starred: values.starred
    }
  };
}

/** Copy the starter list into the user's account, skipping rows already copied. */
export async function importStarterCandidates(pb: PocketBase, ownerId: string): Promise<number> {
  const existing = await pb.collection('finder_candidates').getFullList({
    filter: pb.filter('owner = {:owner} && starter_key != ""', { owner: ownerId }),
    fields: 'starter_key'
  });
  const have = new Set(existing.map((r) => r.starter_key as string));
  let added = 0;
  for (const s of STARTER_CANDIDATES) {
    if (have.has(s.key)) continue;
    await pb.collection('finder_candidates').create({
      owner: ownerId,
      brand: s.brand,
      models: s.models,
      years: s.years,
      material: s.material,
      tier: s.tier,
      notes: s.notes,
      starred: false,
      starter_key: s.key
    });
    added++;
  }
  return added;
}

/** The candidate, if it exists and belongs to the owner; otherwise null. */
export async function getOwnedCandidate(
  pb: PocketBase,
  id: string,
  ownerId: string
): Promise<FinderCandidateRecord | null> {
  if (!id) return null;
  try {
    const c = await pb.collection('finder_candidates').getOne(id);
    return c.owner === ownerId ? (c as unknown as FinderCandidateRecord) : null;
  } catch {
    return null;
  }
}

// ---- Listings -------------------------------------------------------------

export function parseListingForm(form: FormData): Parsed {
  const values = {
    url: str(form, 'url'),
    candidate: str(form, 'candidate'),
    brand: str(form, 'brand'),
    model: str(form, 'model'),
    year: str(form, 'year'),
    frame_size: str(form, 'frame_size'),
    material: str(form, 'material'),
    rear_speeds: str(form, 'rear_speeds'),
    brakes: str(form, 'brakes'),
    wheel_size: str(form, 'wheel_size'),
    price: str(form, 'price'),
    shipping: str(form, 'shipping'),
    site: str(form, 'site'),
    location: str(form, 'location'),
    condition: str(form, 'condition'),
    status: str(form, 'status') || 'watching',
    found_on: str(form, 'found_on'),
    notes: str(form, 'notes')
  };
  const errors: Record<string, string> = {};
  if (!values.brand) errors.brand = 'A brand is required.';
  if (values.url && !/^https?:\/\/\S+$/i.test(values.url))
    errors.url = 'Start the link with https:// — for example https://www.ebay.com/itm/…';

  const year = num(values.year, { int: true });
  if (year === 'bad' || (typeof year === 'number' && (year < 1970 || year > 2100)))
    errors.year = 'Enter a 4-digit year, like 1996.';
  const speeds = num(values.rear_speeds, { int: true });
  if (speeds === 'bad' || (typeof speeds === 'number' && (speeds < 1 || speeds > 13)))
    errors.rear_speeds = 'Enter the number of rear cogs, from 1 to 13.';
  const price = num(values.price);
  if (price === 'bad') errors.price = 'Enter a price in dollars, like 250.';
  const shipping = num(values.shipping);
  if (shipping === 'bad') errors.shipping = 'Enter an amount in dollars, like 40.';
  if (values.found_on && !/^\d{4}-\d{2}-\d{2}$/.test(values.found_on))
    errors.found_on = 'Enter a date.';

  if (Object.keys(errors).length) return { ok: false, values, errors };
  return {
    ok: true,
    values,
    record: {
      url: values.url,
      candidate: values.candidate,
      brand: values.brand,
      model: values.model,
      year,
      frame_size: values.frame_size,
      material: oneOf(MATERIALS, values.material),
      rear_speeds: speeds,
      brakes: oneOf(BRAKES, values.brakes),
      wheel_size: oneOf(WHEELS, values.wheel_size),
      price,
      shipping,
      site: values.site,
      location: values.location,
      condition: oneOf(CONDITIONS, values.condition),
      status: oneOf(STATUSES, values.status) || 'watching',
      // PocketBase date fields take "YYYY-MM-DD 00:00:00.000Z".
      found_on: values.found_on ? `${values.found_on} 00:00:00.000Z` : '',
      notes: values.notes
    }
  };
}

/** Drop a candidate link that isn't the owner's (or no longer exists). */
export async function checkListingLinks(
  pb: PocketBase,
  record: Record<string, any>,
  ownerId: string
): Promise<Record<string, any>> {
  const c = await getOwnedCandidate(pb, record.candidate, ownerId);
  return { ...record, candidate: c ? c.id : '' };
}

/** Form values for editing an existing listing. */
export function listingToValues(l: FinderListingRecord): Record<string, any> {
  return {
    ...l,
    year: l.year ?? '',
    rear_speeds: l.rear_speeds ?? '',
    price: l.price ?? '',
    shipping: l.shipping ?? '',
    found_on: l.found_on ? l.found_on.slice(0, 10) : ''
  };
}

/**
 * "Bought it — add to my bikes": create a bike from the listing, mark the
 * listing bought and link it to the new bike. Returns the new bike's id.
 */
export async function addListingToBikes(
  pb: PocketBase,
  listing: FinderListingRecord,
  ownerId: string
): Promise<string> {
  if (listing.bike) return listing.bike;
  const noteBits = [
    listing.frame_size ? `Frame size: ${listing.frame_size}` : '',
    listing.url ? `Listing: ${listing.url}` : '',
    listing.notes ?? ''
  ].filter(Boolean);
  const bike = await pb.collection('bikes').create({
    owner: ownerId,
    name: listingTitle(listing) || listing.brand,
    make: listing.brand,
    model: listing.model ?? '',
    year: listing.year ?? null,
    notes: noteBits.join('\n'),
    is_active: false
  });
  await pb.collection('finder_listings').update(listing.id, { status: 'bought', bike: bike.id });
  return bike.id;
}
