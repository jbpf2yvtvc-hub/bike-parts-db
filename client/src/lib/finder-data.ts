/**
 * Bike Finder (§13) — shared, client-safe logic and data.
 *
 * The search targets are 26" mountain bikes with rim brakes and an 8+ speed
 * rear cassette; steel preferred, aluminum accepted when it's a later model
 * (LATER_MODEL_YEAR+) or from one of EXCEPTION_BRANDS. Those rules live here
 * so the server (filters, stats) and the pages (badges) agree.
 */
import type {
  FinderBrakes,
  FinderCandidateRecord,
  FinderCondition,
  FinderListingRecord,
  FinderMaterial,
  FinderStatus,
  FinderTier,
  FinderWheel
} from './types';

export const EXCEPTION_BRANDS = ['Klein', 'Cannondale', 'KHS'];
/** Aluminum from this model year on counts as a "later model". */
export const LATER_MODEL_YEAR = 1998;
export const MIN_REAR_SPEEDS = 8;

export const MATERIALS: { value: FinderMaterial; label: string }[] = [
  { value: 'steel', label: 'Steel' },
  { value: 'aluminum', label: 'Aluminum' },
  { value: 'titanium', label: 'Titanium' },
  { value: 'carbon', label: 'Carbon' },
  { value: 'other', label: 'Other' }
];
export const TIERS: { value: FinderTier; label: string }[] = [
  { value: 'entry', label: 'Entry' },
  { value: 'mid', label: 'Mid' },
  { value: 'high', label: 'High' }
];
export const BRAKES: { value: FinderBrakes; label: string }[] = [
  { value: 'v-brake', label: 'V-brake' },
  { value: 'cantilever', label: 'Cantilever' },
  { value: 'u-brake', label: 'U-brake / roller cam' },
  { value: 'disc', label: 'Disc' }
];
export const WHEELS: { value: FinderWheel; label: string }[] = [
  { value: '26', label: '26 in' },
  { value: '27.5', label: '27.5 in' },
  { value: '29', label: '29 in' },
  { value: 'other', label: 'Other' }
];
export const CONDITIONS: { value: FinderCondition; label: string }[] = [
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'project', label: 'Project' }
];
export const STATUSES: { value: FinderStatus; label: string }[] = [
  { value: 'watching', label: 'Watching' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'test_ride', label: 'Test ride set' },
  { value: 'bought', label: 'Bought' },
  { value: 'passed', label: 'Passed' },
  { value: 'gone', label: 'Sold / gone' }
];
export const SITES = ['eBay', 'Craigslist', 'Facebook Marketplace', 'Pinkbike', 'OfferUp', 'Local shop', 'Bike co-op'];

export function labelOf<T extends string>(list: { value: T; label: string }[], v: string | undefined | null): string {
  return list.find((x) => x.value === v)?.label ?? '';
}

/** Listings still worth acting on. */
export function isInPlay(status: FinderStatus): boolean {
  return status === 'watching' || status === 'contacted' || status === 'test_ride';
}

// ---- Why a candidate qualifies --------------------------------------------

export type QualifyKind = 'steel' | 'brand' | 'later' | 'no' | 'unknown';

function firstYear(years: string | undefined): number | null {
  const m = String(years ?? '').match(/\d{4}/);
  return m ? Number(m[0]) : null;
}

function isExceptionBrand(brand: string | undefined): boolean {
  const b = String(brand ?? '').trim().toLowerCase();
  return EXCEPTION_BRANDS.some((x) => x.toLowerCase() === b);
}

export function qualifies(c: Pick<FinderCandidateRecord, 'brand' | 'material' | 'years'>): {
  kind: QualifyKind;
  label: string;
} {
  if (c.material === 'steel') return { kind: 'steel', label: 'Steel' };
  if (c.material === 'aluminum') {
    if (isExceptionBrand(c.brand)) return { kind: 'brand', label: `Aluminum · ${c.brand.trim()}` };
    const y = firstYear(c.years);
    if (y && y >= LATER_MODEL_YEAR) return { kind: 'later', label: 'Aluminum · later model' };
    if (y) return { kind: 'no', label: `Aluminum before ${LATER_MODEL_YEAR}` };
    return { kind: 'unknown', label: 'Aluminum · years?' };
  }
  if (!c.material) return { kind: 'unknown', label: 'Material not set' };
  return { kind: 'no', label: labelOf(MATERIALS, c.material) };
}

// ---- Rule check for a found listing ---------------------------------------

export type RuleLevel = 'ok' | 'warn' | 'bad';
export interface RuleFlag {
  level: RuleLevel;
  label: string;
}

export function ruleCheck(l: Partial<FinderListingRecord>): { flags: RuleFlag[]; verdict: RuleLevel } {
  const flags: RuleFlag[] = [];
  const sp = l.rear_speeds;
  if (sp == null || Number.isNaN(sp)) flags.push({ level: 'warn', label: 'Speeds unknown' });
  else if (sp < MIN_REAR_SPEEDS) flags.push({ level: 'bad', label: `${sp}-speed (needs ${MIN_REAR_SPEEDS}+)` });
  else flags.push({ level: 'ok', label: `${sp}-speed` });

  if (!l.brakes) flags.push({ level: 'warn', label: 'Brakes unknown' });
  else if (l.brakes === 'disc') flags.push({ level: 'bad', label: 'Disc brakes' });
  else flags.push({ level: 'ok', label: labelOf(BRAKES, l.brakes) });

  if (!l.wheel_size) flags.push({ level: 'warn', label: 'Wheel size unknown' });
  else if (l.wheel_size !== '26') flags.push({ level: 'bad', label: `${labelOf(WHEELS, l.wheel_size)} wheels` });
  else flags.push({ level: 'ok', label: '26 in' });

  if (!l.material) flags.push({ level: 'warn', label: 'Material unknown' });
  else if (l.material === 'steel') flags.push({ level: 'ok', label: 'Steel' });
  else if (l.material === 'aluminum') {
    if (isExceptionBrand(l.brand)) flags.push({ level: 'ok', label: `Aluminum (${String(l.brand).trim()})` });
    else if (l.year && l.year >= LATER_MODEL_YEAR) flags.push({ level: 'ok', label: `Aluminum, ${l.year}` });
    else if (!l.year) flags.push({ level: 'warn', label: 'Aluminum, year unknown' });
    else flags.push({ level: 'bad', label: `Aluminum, before ${LATER_MODEL_YEAR}` });
  } else flags.push({ level: 'warn', label: labelOf(MATERIALS, l.material) });

  const verdict: RuleLevel = flags.some((f) => f.level === 'bad')
    ? 'bad'
    : flags.some((f) => f.level === 'warn')
      ? 'warn'
      : 'ok';
  return { flags, verdict };
}

export function listingTotal(l: Pick<FinderListingRecord, 'price' | 'shipping'>): number | null {
  if (l.price == null && l.shipping == null) return null;
  return (l.price ?? 0) + (l.shipping ?? 0);
}

export function listingTitle(l: Pick<FinderListingRecord, 'year' | 'brand' | 'model'>): string {
  return [l.year, l.brand, l.model].filter((x) => x !== null && x !== undefined && x !== '').join(' ');
}

export function formatMoney(n: number | null | undefined): string {
  if (n == null) return '—';
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/** Only http(s) links are rendered as links; anything else stays text. */
export function safeHttpUrl(url: string | undefined | null): string | null {
  const u = String(url ?? '').trim();
  return /^https?:\/\/[^\s]+$/i.test(u) ? u : null;
}

// ---- Marketplace search links ---------------------------------------------

/**
 * "Apex, Axis, Ascent EX" -> ["Apex","Axis","Ascent EX"]. Drops "(notes)" and
 * the word "series"; expands "Stumpjumper M2/M4"; drops sub-trims a shorter
 * term already finds ("Pulse" covers "Pulse Comp").
 */
export function modelTerms(models: string): string[] {
  const out: string[] = [];
  models
    .replace(/\([^)]*\)/g, '')
    .split(',')
    .map((s) => s.replace(/\bseries\b/i, '').trim())
    .filter(Boolean)
    .forEach((t) => {
      const sl = t.match(/^(.*\s)(\S+)\/(\S+)$/);
      if (sl) out.push(sl[1] + sl[2], sl[1] + sl[3]);
      else out.push(t);
    });
  const u = [...new Set(out)];
  return u.filter((t) => !u.some((o) => o !== t && t.toLowerCase().startsWith(o.toLowerCase() + ' ')));
}

export interface SearchLinks {
  terms: string[];
  ebay: string;
  marketplace: { term: string; href: string }[];
  bikepedia: string;
  bluebook: string;
}

export function searchLinks(brand: string, models: string): SearchLinks {
  const terms = modelTerms(models);
  const enc = encodeURIComponent;
  const quoteIfSpaced = (t: string) => (/\s/.test(t) ? `"${t}"` : t);
  // eBay "either/or": comma-separated words in parentheses, no spaces.
  const ebayModels =
    terms.length > 1 ? `(${terms.map(quoteIfSpaced).join(',')})` : quoteIfSpaced(terms[0] ?? '');
  // Google uses a plain OR.
  const googleModels =
    terms.length > 1 ? `(${terms.map((t) => `"${t}"`).join(' OR ')})` : `"${terms[0] ?? ''}"`;
  const spec = enc(`${brand} ${googleModels}`);
  return {
    terms,
    ebay: `https://www.ebay.com/sch/i.html?_nkw=${enc(`${brand} ${ebayModels} 26`)}`,
    // Marketplace has no OR search, so one link per model.
    marketplace: terms.map((term) => ({
      term,
      href: `https://www.facebook.com/marketplace/search/?query=${enc(`${brand} ${term} 26`)}`
    })),
    bikepedia: `https://www.google.com/search?q=site%3Abikepedia.com+${spec}`,
    bluebook: `https://www.google.com/search?q=site%3Abicyclebluebook.com+${spec}`
  };
}

// ---- Starter list ---------------------------------------------------------
// Copied into a user's account on request ("Add the starter list"). Years are
// rough windows when the model was commonly sold with 8+ speeds and rim brakes;
// confirm each year's spec before buying. `key` is stable: never rename one.

export interface StarterCandidate {
  key: string;
  brand: string;
  models: string;
  years: string;
  material: FinderMaterial;
  tier: FinderTier;
  notes: string;
}

export const STARTER_CANDIDATES: StarterCandidate[] = [
  { key: 'bridgestone-mb', brand: 'Bridgestone', models: 'MB-1, MB-2, MB-3', years: '1993–1994', material: 'steel', tier: 'high', notes: 'Bridgestone left the US market after 1994. 8-speed most likely on MB-1/MB-2 — confirm year.' },
  { key: 'breezer', brand: 'Breezer', models: 'Lightning, Storm, Jet Stream', years: '1993–1997', material: 'steel', tier: 'high', notes: 'Joe Breeze designs; quality butted tubing.' },
  { key: 'bontrager', brand: 'Bontrager', models: 'Race, Race Lite, Privateer', years: '1993–1997', material: 'steel', tier: 'high', notes: 'Santa Cruz-built frames are most sought after.' },
  { key: 'fat-chance', brand: 'Fat Chance', models: 'Yo Eddy, Wicked Fat Chance', years: '1993–1997', material: 'steel', tier: 'high', notes: 'Often sold as framesets; build kits vary.' },
  { key: 'ritchey', brand: 'Ritchey', models: 'P-21, P-22, P-23, Ultra', years: '1993–2004', material: 'steel', tier: 'high', notes: 'Often framesets; check what parts come with it.' },
  { key: 'salsa', brand: 'Salsa', models: 'Ala Carte', years: '1993–2003', material: 'steel', tier: 'high', notes: 'Mostly framesets built up by owners.' },
  { key: 'ibis', brand: 'Ibis', models: 'Mojo (steel)', years: '1993–1999', material: 'steel', tier: 'high', notes: 'Collectible; prices can be high.' },
  { key: 'yeti', brand: 'Yeti', models: 'FRO, Ultimate', years: '1993–1996', material: 'steel', tier: 'high', notes: 'Yeti ARC is aluminum — not the same.' },
  { key: 'trek-900', brand: 'Trek', models: '930, 950, 970, 990 (Single Track)', years: '1993–1997', material: 'steel', tier: 'mid', notes: '970/990 most likely 8-speed; 930/950 vary by year.' },
  { key: 'trek-800', brand: 'Trek', models: '830, 850, 880', years: '1995–2000', material: 'steel', tier: 'entry', notes: 'Many are 7-speed or freewheel — check carefully.' },
  { key: 'specialized-stumpjumper', brand: 'Specialized', models: 'Stumpjumper (steel years)', years: '1993–1995', material: 'steel', tier: 'high', notes: 'Some Stumpjumper Comp years were M2 aluminum — check the sticker.' },
  { key: 'specialized-rockhopper', brand: 'Specialized', models: 'Rockhopper, Rockhopper Comp', years: '1993–1998', material: 'steel', tier: 'mid', notes: 'Steel until the A1 aluminum version took over.' },
  { key: 'gt-steel', brand: 'GT', models: 'Psyclone, Karakoram, Avalanche (steel years), Tequesta', years: '1993–1997', material: 'steel', tier: 'mid', notes: 'Triple-triangle frames. Psyclone is the top steel trim.' },
  { key: 'fisher-steel', brand: 'Gary Fisher', models: 'Hoo Koo E Koo, Paragon, Procaliber, Aquila', years: '1993–1997', material: 'steel', tier: 'mid', notes: 'Paragon/Procaliber are upper trims.' },
  { key: 'kona-steel', brand: 'Kona', models: 'Explosif, Lava Dome, Kilauea, Cindercone, Fire Mountain, Hahanna', years: '1993–2005', material: 'steel', tier: 'mid', notes: 'Kona kept steel longer than most. Explosif is the top steel model; Fire Mountain/Hahanna are entry.' },
  { key: 'rocky-mountain', brand: 'Rocky Mountain', models: 'Blizzard, Hammer, Fusion, Equipe', years: '1993–1999', material: 'steel', tier: 'mid', notes: 'Blizzard is the classic upper steel model.' },
  { key: 'marin-steel', brand: 'Marin', models: 'Team Marin, Eldridge Grade, Pine Mountain, Bear Valley, Palisades Trail, Nail Trail', years: '1993–1998', material: 'steel', tier: 'mid', notes: 'Wide range; Palisades/Bear Valley lower, Team/Eldridge upper.' },
  { key: 'jamis', brand: 'Jamis', models: 'Dragon, Exile, Dakota', years: '1996–2005', material: 'steel', tier: 'mid', notes: 'Dragon used Reynolds 853 in later years; V-brake versions common.' },
  { key: 'diamondback', brand: 'Diamondback', models: 'Apex, Axis, Ascent EX', years: '1993–1997', material: 'steel', tier: 'mid', notes: 'Apex/Axis are upper trims.' },
  { key: 'schwinn', brand: 'Schwinn', models: 'Paramount (steel), Moab', years: '1993–1997', material: 'steel', tier: 'high', notes: 'Some Paramount-series bikes were aluminum or titanium — check.' },
  { key: 'khs-montana', brand: 'KHS', models: 'Montana Team, Montana Pro, Montana Comp', years: '1993–1999', material: 'steel', tier: 'mid', notes: 'Team/Pro share a True Temper chromoly frame. Lower Montana Trail/Sport are hi-tensile and mostly 7-speed.' },
  { key: 'mongoose-iboc', brand: 'Mongoose', models: 'IBOC Pro, IBOC Comp, IBOC Team', years: '1993–1996', material: 'steel', tier: 'mid', notes: 'Pre-department-store era Mongoose.' },
  { key: 'univega-alpina', brand: 'Univega', models: 'Alpina series (upper trims)', years: '1993–1996', material: 'steel', tier: 'mid', notes: 'Trim names vary by year — check spec.' },
  { key: 'bianchi', brand: 'Bianchi', models: 'Ocelot, Grizzly', years: '1993–1998', material: 'steel', tier: 'entry', notes: 'Often good value; check for 7-speed years.' },
  { key: 'nishiki', brand: 'Nishiki', models: 'Alien, Cascade', years: '1993–1995', material: 'steel', tier: 'mid', notes: 'Alien has a distinctive curved top tube.' },
  { key: 'surly-troll', brand: 'Surly', models: 'Troll', years: '2011–later', material: 'steel', tier: 'mid', notes: "Modern 26-in steel frame with V-brake and disc mounts. Complete bikes often shipped with discs — you'd fit V-brakes." },
  { key: 'cannondale-m', brand: 'Cannondale', models: 'M500, M700, M800, M900, M1000, Beast of the East', years: '1993–1998', material: 'aluminum', tier: 'mid', notes: 'Big-tube aluminum hardtails. Lower M-series may be 7-speed.' },
  { key: 'cannondale-f', brand: 'Cannondale', models: 'F500, F700, F900, F1000 (Headshok)', years: '1996–2002', material: 'aluminum', tier: 'mid', notes: 'Headshok front suspension needs Cannondale-specific service.' },
  { key: 'cannondale-superv', brand: 'Cannondale', models: 'Super V (full suspension)', years: '1994–1999', material: 'aluminum', tier: 'high', notes: 'Rim-brake full suspension; check pivot and shock condition.' },
  { key: 'klein-pulse', brand: 'Klein', models: 'Pulse, Pulse Comp, Pulse Race', years: '1994–2001', material: 'aluminum', tier: 'mid', notes: '1997 Pulse Comp came with Deore LX V-brakes.' },
  { key: 'klein-attitude', brand: 'Klein', models: 'Attitude (Comp/Race/Pro), Adroit, Fervor, Rascal', years: '1993–2002', material: 'aluminum', tier: 'high', notes: 'Adroit is the top hardtail; Fervor/Rascal are pre-1994 names.' },
  { key: 'klein-mantra', brand: 'Klein', models: 'Mantra (full suspension)', years: '1996–2001', material: 'aluminum', tier: 'high', notes: 'Check whether a given year had rim or disc brakes.' },
  { key: 'khs-alite', brand: 'KHS', models: 'Alite series (e.g. Alite 1000, 3000)', years: '1997–2005', material: 'aluminum', tier: 'mid', notes: "KHS's aluminum line; spec varies by number." },
  { key: 'trek-alu', brand: 'Trek', models: '4500, 6000, 6500, 6700, 8000, 8500', years: '1998–2005', material: 'aluminum', tier: 'mid', notes: '6500/8000 are common, good-value V-brake hardtails.' },
  { key: 'specialized-alu', brand: 'Specialized', models: 'Rockhopper A1, Stumpjumper M2/M4', years: '1998–2005', material: 'aluminum', tier: 'mid', notes: 'Late years moved to disc — check.' },
  { key: 'gt-alu', brand: 'GT', models: 'Avalanche, Zaskar (aluminum)', years: '1998–2004', material: 'aluminum', tier: 'mid', notes: 'Zaskar is the upper model.' },
  { key: 'giant-alu', brand: 'Giant', models: 'XTC, Yukon', years: '1998–2004', material: 'aluminum', tier: 'mid', notes: 'Light, common, usually fairly priced.' },
  { key: 'fisher-alu', brand: 'Gary Fisher', models: 'Tassajara, Marlin, Big Sur', years: '1999–2005', material: 'aluminum', tier: 'mid', notes: 'Check brake type on 2004–2005 bikes.' },
  { key: 'kona-alu', brand: 'Kona', models: 'Kula, Blast', years: '1998–2005', material: 'aluminum', tier: 'mid', notes: 'Kula is the upper model.' },
  { key: 'marin-alu', brand: 'Marin', models: 'Rocky Ridge, Indian Fire Trail', years: '1999–2005', material: 'aluminum', tier: 'mid', notes: 'Mid-range V-brake hardtails.' }
];
