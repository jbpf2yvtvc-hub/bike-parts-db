/** Shared record shapes (mirror the PocketBase collections in §5.2). */

export type Disposition = 'keep' | 'for_sale' | 'donate' | 'unknown';

export const DISPOSITIONS: { value: Disposition; label: string }[] = [
  { value: 'keep', label: 'Keep' },
  { value: 'for_sale', label: 'For sale' },
  { value: 'donate', label: 'Donate' },
  { value: 'unknown', label: 'Unknown' }
];

export interface PartRecord {
  id: string;
  owner: string;
  type_id: string;
  attributes: Record<string, any>;
  quantity?: number;
  // Distinct bikes this part is installed on (multi-relation).
  bikes?: string[];
  // Units of this part installed per bike: { [bikeId]: count }. Sum <= quantity.
  bike_qty?: Record<string, number>;
  disposition: Disposition;
  acquisition_date?: string;
  acquisition_price?: number;
  asking_price?: number;
  tags?: string;
  created?: string;
  updated?: string;
  // expanded relations (PocketBase `expand`)
  expand?: { bikes?: BikeRecord[] };
}

export interface BikeRecord {
  id: string;
  owner: string;
  name: string;
  make?: string;
  model?: string;
  year?: number;
  color?: string;
  notes?: string;
  is_active?: boolean;
  created?: string;
  updated?: string;
}

// ---- Bike Finder (§13) ----------------------------------------------------

export type FinderMaterial = 'steel' | 'aluminum' | 'titanium' | 'carbon' | 'other';
export type FinderTier = 'entry' | 'mid' | 'high';
export type FinderBrakes = 'v-brake' | 'cantilever' | 'u-brake' | 'disc';
export type FinderWheel = '26' | '27.5' | '29' | 'other';
export type FinderCondition = 'excellent' | 'good' | 'fair' | 'project';
export type FinderStatus = 'watching' | 'contacted' | 'test_ride' | 'bought' | 'passed' | 'gone';

export interface FinderCandidateRecord {
  id: string;
  owner: string;
  brand: string;
  /** Comma-separated model names, e.g. "Apex, Axis, Ascent EX". */
  models: string;
  years?: string;
  material?: FinderMaterial | '';
  tier?: FinderTier | '';
  notes?: string;
  starred?: boolean;
  starter_key?: string;
  created?: string;
  updated?: string;
}

export interface FinderListingRecord {
  id: string;
  owner: string;
  candidate?: string;
  bike?: string;
  url?: string;
  brand: string;
  model?: string;
  year?: number | null;
  frame_size?: string;
  material?: FinderMaterial | '';
  rear_speeds?: number | null;
  brakes?: FinderBrakes | '';
  wheel_size?: FinderWheel | '';
  price?: number | null;
  shipping?: number | null;
  site?: string;
  location?: string;
  condition?: FinderCondition | '';
  status: FinderStatus;
  found_on?: string;
  notes?: string;
  created?: string;
  updated?: string;
  expand?: { candidate?: FinderCandidateRecord; bike?: BikeRecord };
}

export interface ChecklistProgressRecord {
  id: string;
  bike: string;
  owner: string;
  config: Record<string, string>;
  checked_items: string[];
  part_links: Record<string, string>;
}
