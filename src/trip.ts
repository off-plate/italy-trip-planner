// ---- Italian Riviera trip data model ----
// All money in EUR. UI converts to CZK at FX.
export const FX = 25; // 1 EUR = 25 CZK
export const eur = (n: number) => `€${Math.round(n).toLocaleString()}`;
export const kc = (n: number) => `${Math.round(n * FX).toLocaleString()} Kč`;

export type PackageId = 'saver' | 'balanced' | 'comfort';
export const PACKAGES: { id: PackageId; name: string; blurb: string; color: string }[] = [
  { id: 'saver', name: 'Saver', blurb: 'One-push drives, budget apartments, cook most meals. ~20K/person.', color: '#2f7d54' },
  { id: 'balanced', name: 'Balanced', blurb: 'Overnight near Innsbruck, nicer apartment, mix of eating out + the boat trip.', color: '#1b6f8c' },
  { id: 'comfort', name: 'Comfort', blurb: 'Villa-tier stays, eat out freely, every boat, tour and beach club.', color: '#c8973f' },
];

export type Kind = 'drive' | 'sight' | 'eat' | 'sleep' | 'beach' | 'activity' | 'rest' | 'fuel' | 'toll' | 'city';
export const KIND_ICON: Record<Kind, string> = {
  drive: '🚗', sight: '📸', eat: '🍽️', sleep: '🛏️', beach: '🏖️',
  activity: '🎟️', rest: '😎', fuel: '⛽', toll: '🎫', city: '🏙️',
};

export type Place = { id: string; name: string; coord: [number, number]; kind: Kind };

export const PLACES: Record<string, Place> = {
  prague: { id: 'prague', name: 'Prague', coord: [50.0755, 14.4378], kind: 'city' },
  innsbruck: { id: 'innsbruck', name: 'Innsbruck', coord: [47.2692, 11.4041], kind: 'city' },
  levanto: { id: 'levanto', name: 'Levanto', coord: [44.1699, 9.6113], kind: 'sleep' },
  monterosso: { id: 'monterosso', name: 'Monterosso al Mare', coord: [44.1461, 9.6539], kind: 'beach' },
  vernazza: { id: 'vernazza', name: 'Vernazza', coord: [44.1353, 9.6841], kind: 'sight' },
  manarola: { id: 'manarola', name: 'Manarola', coord: [44.1069, 9.7281], kind: 'sight' },
  riomaggiore: { id: 'riomaggiore', name: 'Riomaggiore', coord: [44.0997, 9.7374], kind: 'sight' },
  portovenere: { id: 'portovenere', name: 'Portovenere', coord: [44.0530, 9.8378], kind: 'sight' },
  tellaro: { id: 'tellaro', name: 'Tellaro', coord: [44.0717, 9.8861], kind: 'sight' },
  puntabianca: { id: 'puntabianca', name: 'Punta Bianca (Montemarcello)', coord: [44.0606, 9.9560], kind: 'beach' },
  carrara: { id: 'carrara', name: 'Carrara marble quarries', coord: [44.0995, 10.1290], kind: 'sight' },
  sestri: { id: 'sestri', name: 'Sestri Levante', coord: [44.2715, 9.3934], kind: 'sight' },
  chiavari: { id: 'chiavari', name: 'Chiavari', coord: [44.3168, 9.3214], kind: 'sleep' },
  lavagna: { id: 'lavagna', name: 'Lavagna', coord: [44.3083, 9.3450], kind: 'beach' },
  rapallo: { id: 'rapallo', name: 'Rapallo', coord: [44.3500, 9.2300], kind: 'city' },
  smargherita: { id: 'smargherita', name: 'Santa Margherita Ligure', coord: [44.3356, 9.2107], kind: 'city' },
  paraggi: { id: 'paraggi', name: 'Paraggi beach', coord: [44.3170, 9.2155], kind: 'beach' },
  portofino: { id: 'portofino', name: 'Portofino', coord: [44.3036, 9.2096], kind: 'sight' },
  faro: { id: 'faro', name: 'Faro di Portofino (lighthouse)', coord: [44.2965, 9.2160], kind: 'sight' },
  sanfruttuoso: { id: 'sanfruttuoso', name: 'San Fruttuoso', coord: [44.3155, 9.1740], kind: 'sight' },
  camogli: { id: 'camogli', name: 'Camogli', coord: [44.3486, 9.1530], kind: 'sight' },
  genoa: { id: 'genoa', name: 'Genoa', coord: [44.4056, 8.9463], kind: 'city' },
};

// cost can be a flat number, or per-package. undefined => no cost.
export type Cost = number | Partial<Record<PackageId, number>>;
export function costFor(c: Cost | undefined, p: PackageId): number {
  if (c == null) return 0;
  if (typeof c === 'number') return c;
  return c[p] ?? 0;
}

export type Item = {
  id: string;
  kind: Kind;
  title: string;
  note?: string;
  placeId?: string;       // pin on map
  cost?: Cost;            // EUR, group of 4
  in?: PackageId[];       // packages this item belongs to (default: all)
};
export function itemActive(it: Item, p: PackageId): boolean {
  return !it.in || it.in.includes(p);
}

export type Day = {
  id: string;
  n: number;
  date: string;
  title: string;
  tag: string;
  travelMode: 'car' | 'train' | 'walk' | 'boat' | 'mixed';
  route: string[];        // ordered place ids for the day's map (car/train route)
  items: Item[];
};

const A = (id: string, kind: Kind, title: string, opts: Partial<Item> = {}): Item => ({ id, kind, title, ...opts });

export const DAYS: Day[] = [
  {
    id: 'd1', n: 1, date: 'Sat', title: 'Prague → Levanto', tag: 'Drive south', travelMode: 'car',
    route: ['prague', 'innsbruck', 'levanto'],
    items: [
      A('d1-drive', 'drive', 'Prague → Levanto (~950 km)', { note: 'One push (Saver) or split with an Innsbruck overnight (Balanced/Comfort). Fuel up in Prague, top up in Austria.' }),
      A('d1-fuel', 'fuel', 'Fuel (Prague + Austria + Italy)', { cost: 166 }),
      A('d1-toll', 'toll', 'CZ + AT vignettes + outbound tolls', { cost: 60 }),
      A('d1-innsbruck', 'sleep', 'Innsbruck overnight (split the drive)', { placeId: 'innsbruck', in: ['balanced', 'comfort'], cost: { balanced: 130, comfort: 215 }, note: 'Safer than 11h in one go.' }),
      A('d1-food', 'eat', 'Roadside meals + arrival dinner', { cost: { saver: 55, balanced: 90, comfort: 130 } }),
      A('d1-sleep', 'sleep', 'Levanto apartment (night 1)', { placeId: 'levanto', cost: { saver: 160, balanced: 300, comfort: 550 } }),
    ],
  },
  {
    id: 'd2', n: 2, date: 'Sun', title: 'Cinque Terre', tag: 'By train', travelMode: 'train',
    route: ['levanto', 'monterosso', 'vernazza', 'manarola', 'riomaggiore'],
    items: [
      A('d2-card', 'activity', 'Cinque Terre Treno Card (trains + trails + Via dell\'Amore)', { cost: 140, note: '€35/person. Board before 09:00 to beat crowds.' }),
      A('d2-monterosso', 'beach', 'Monterosso al Mare', { placeId: 'monterosso' }),
      A('d2-vernazza', 'sight', 'Vernazza harbour viewpoint + lunch Il Pirata', { placeId: 'vernazza' }),
      A('d2-manarola', 'sight', 'Manarola — the postcard viewpoint', { placeId: 'manarola' }),
      A('d2-riomaggiore', 'sight', 'Riomaggiore — fried-seafood cone, sunset', { placeId: 'riomaggiore' }),
      A('d2-food', 'eat', 'Self-cater breakfast, cheap CT lunch, dinner', { cost: { saver: 80, balanced: 150, comfort: 230 } }),
      A('d2-park', 'fuel', 'Levanto parking', { cost: 5 }),
      A('d2-sleep', 'sleep', 'Levanto apartment (night 2)', { placeId: 'levanto', cost: { saver: 160, balanced: 300, comfort: 550 } }),
    ],
  },
  {
    id: 'd3', n: 3, date: 'Mon', title: 'Portovenere, Tellaro & cliffs', tag: 'Car day south', travelMode: 'car',
    route: ['levanto', 'portovenere', 'tellaro', 'puntabianca', 'levanto'],
    items: [
      A('d3-portovenere', 'sight', 'Portovenere — San Pietro church on the rock', { placeId: 'portovenere' }),
      A('d3-tellaro', 'sight', 'Tellaro — village on the rocks', { placeId: 'tellaro' }),
      A('d3-punta', 'beach', 'Punta Bianca — white cliffs, turquoise cove (hike)', { placeId: 'puntabianca' }),
      A('d3-carrara', 'sight', 'Carrara marble quarries 4×4 tour', { placeId: 'carrara', in: ['comfort'], cost: 88 }),
      A('d3-food', 'eat', 'Breakfast, Anciùa street-food lunch, dinner', { cost: { saver: 95, balanced: 150, comfort: 230 } }),
      A('d3-fuel', 'fuel', 'Local driving fuel + parking', { cost: 31 }),
      A('d3-sleep', 'sleep', 'Levanto apartment (night 3)', { placeId: 'levanto', cost: { saver: 160, balanced: 300, comfort: 550 } }),
    ],
  },
  {
    id: 'd4', n: 4, date: 'Tue', title: 'Levanto → Chiavari', tag: 'Transfer', travelMode: 'car',
    route: ['levanto', 'sestri', 'chiavari'],
    items: [
      A('d4-drive', 'drive', 'Levanto → Chiavari (~45 min)', { note: 'Optional photo stop in Sestri Levante on the way.' }),
      A('d4-chiavari', 'city', 'Chiavari — check in, own beach, evening passeggiata', { placeId: 'chiavari' }),
      A('d4-food', 'eat', 'Breakfast, lunch en route, trattoria dinner', { cost: { saver: 100, balanced: 150, comfort: 220 } }),
      A('d4-fuel', 'fuel', 'Transfer fuel', { cost: 15 }),
      A('d4-sleep', 'sleep', 'Chiavari apartment (night 1)', { placeId: 'chiavari', cost: { saver: 150, balanced: 280, comfort: 480 } }),
    ],
  },
  {
    id: 'd5', n: 5, date: 'Wed', title: 'Portofino', tag: 'Day trip by car', travelMode: 'car',
    route: ['chiavari', 'smargherita', 'paraggi', 'portofino', 'faro'],
    items: [
      A('d5-drive', 'drive', 'Drive Chiavari → Portofino (~22 min)', { note: 'You have the car — drive it. Park at Santa Margherita and bus/walk in if Portofino ZTL is closed.' }),
      A('d5-paraggi', 'beach', 'Paraggi — cove swim, clearest water in Liguria', { placeId: 'paraggi' }),
      A('d5-portofino', 'sight', 'Portofino piazzetta — the iconic harbour', { placeId: 'portofino' }),
      A('d5-faro', 'sight', 'Faro di Portofino — lighthouse walk', { placeId: 'faro' }),
      A('d5-beachclub', 'activity', 'Paraggi beach club (sunbeds)', { placeId: 'paraggi', in: ['balanced', 'comfort'], cost: { balanced: 80, comfort: 160 } }),
      A('d5-food', 'eat', 'Breakfast, Portofino focaccia, dinner', { cost: { saver: 70, balanced: 150, comfort: 250 } }),
      A('d5-fuel', 'fuel', 'Fuel + parking', { cost: 25 }),
      A('d5-sleep', 'sleep', 'Chiavari apartment (night 2)', { placeId: 'chiavari', cost: { saver: 150, balanced: 280, comfort: 480 } }),
    ],
  },
  {
    id: 'd6', n: 6, date: 'Thu', title: 'San Fruttuoso & Camogli', tag: 'Boat OR beach', travelMode: 'mixed',
    route: ['chiavari', 'camogli', 'sanfruttuoso'],
    items: [
      A('d6-boat', 'activity', 'Boat to San Fruttuoso (no road in) + Camogli', { placeId: 'sanfruttuoso', in: ['balanced', 'comfort'], cost: { balanced: 72, comfort: 96 }, note: 'The one place a boat makes sense — San Fruttuoso has no road. ~€18/person.' }),
      A('d6-camogli', 'sight', 'Camogli — focaccia di Recco, harbour', { placeId: 'camogli' }),
      A('d6-beach', 'beach', 'Free beach day in Chiavari/Lavagna instead', { placeId: 'lavagna', in: ['saver'], note: 'Saver skips the boat and does a free beach + a short drive to Camogli.' }),
      A('d6-food', 'eat', 'Breakfast, Camogli lunch, dinner', { cost: { saver: 95, balanced: 160, comfort: 250 } }),
      A('d6-sleep', 'sleep', 'Chiavari apartment (night 3)', { placeId: 'chiavari', cost: { saver: 150, balanced: 280, comfort: 480 } }),
    ],
  },
  {
    id: 'd7', n: 7, date: 'Fri', title: 'Sestri Levante', tag: 'Day trip', travelMode: 'car',
    route: ['chiavari', 'sestri'],
    items: [
      A('d7-drive', 'drive', 'Drive/train to Sestri Levante (~15 min)', {}),
      A('d7-sestri', 'sight', 'Baia del Silenzio — free pastel crescent beach', { placeId: 'sestri', note: 'Stunning at sunset.' }),
      A('d7-food', 'eat', 'Breakfast, cheap set lunch (Aragosta d\'Oro), dinner', { cost: { saver: 90, balanced: 150, comfort: 230 } }),
      A('d7-fuel', 'fuel', 'Fuel + parking', { cost: 18 }),
      A('d7-sleep', 'sleep', 'Chiavari apartment (night 4)', { placeId: 'chiavari', cost: { saver: 150, balanced: 280, comfort: 480 } }),
    ],
  },
  {
    id: 'd8', n: 8, date: 'Sat', title: 'Beach & rest', tag: 'No-trip day', travelMode: 'walk',
    route: ['chiavari', 'lavagna'],
    items: [
      A('d8-rest', 'rest', 'Rest day — not every day needs a trip', { note: 'Long free sand at Chiavari + Lavagna. Pool if your place has one. Do nothing.' }),
      A('d8-beach', 'beach', 'Chiavari / Lavagna beach', { placeId: 'lavagna' }),
      A('d8-food', 'eat', 'Breakfast, beach picnic, one dinner out', { cost: { saver: 110, balanced: 150, comfort: 230 } }),
      A('d8-sleep', 'sleep', 'Chiavari apartment (night 5)', { placeId: 'chiavari', cost: { saver: 150, balanced: 280, comfort: 480 } }),
    ],
  },
  {
    id: 'd9', n: 9, date: 'Sun', title: 'Flex day', tag: 'Your choice', travelMode: 'mixed',
    route: ['chiavari', 'genoa'],
    items: [
      A('d9-flex', 'rest', 'Pick: another beach, Genoa city day, or a Cinque Terre encore', { note: 'Genoa ~40 min by train (aquarium, old port). Or back to a favourite CT village.' }),
      A('d9-genoa', 'city', 'Genoa (option)', { placeId: 'genoa' }),
      A('d9-food', 'eat', 'Breakfast, lunch out, dinner', { cost: { saver: 90, balanced: 150, comfort: 230 } }),
      A('d9-train', 'activity', 'Train fares (whichever option)', { cost: 40 }),
      A('d9-sleep', 'sleep', 'Chiavari apartment (night 6)', { placeId: 'chiavari', cost: { saver: 150, balanced: 280, comfort: 480 } }),
    ],
  },
  {
    id: 'd10', n: 10, date: 'Mon', title: 'Chiavari → Prague', tag: 'Drive home', travelMode: 'car',
    route: ['chiavari', 'innsbruck', 'prague'],
    items: [
      A('d10-drive', 'drive', 'Chiavari → Prague (~1,000 km)', { note: 'Leave early. Refuel at Campogalliano, top up at Weer.' }),
      A('d10-fuel', 'fuel', 'Fuel (Italy + Austria)', { cost: 166 }),
      A('d10-toll', 'toll', 'Return tolls', { cost: 58 }),
      A('d10-innsbruck', 'sleep', 'Innsbruck overnight (split the drive)', { placeId: 'innsbruck', in: ['comfort'], cost: 215 }),
      A('d10-food', 'eat', 'Roadside meals', { cost: { saver: 50, balanced: 90, comfort: 130 } }),
    ],
  },
];

// ---- budget ----
export type Cat = 'sleep' | 'fuel' | 'toll' | 'eat' | 'activity' | 'beach';
export function catOf(it: Item): Cat {
  if (it.kind === 'sleep') return 'sleep';
  if (it.kind === 'fuel') return 'fuel';
  if (it.kind === 'toll') return 'toll';
  if (it.kind === 'eat') return 'eat';
  return 'activity';
}
export const CAT_LABEL: Record<string, string> = {
  sleep: '🛏️ Accommodation', fuel: '⛽ Fuel & parking', toll: '🎫 Tolls & vignettes',
  eat: '🍽️ Food', activity: '🎟️ Activities',
};

export function dayTotal(day: Day, p: PackageId): number {
  return day.items.filter((i) => itemActive(i, p)).reduce((s, i) => s + costFor(i.cost, p), 0);
}
export function budgetByCat(p: PackageId): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of DAYS) for (const it of d.items) {
    if (!itemActive(it, p)) continue;
    const c = costFor(it.cost, p);
    if (!c) continue;
    const cat = catOf(it);
    out[cat] = (out[cat] || 0) + c;
  }
  return out;
}
export function grandTotal(p: PackageId): number {
  return DAYS.reduce((s, d) => s + dayTotal(d, p), 0);
}
export const TRAVELERS_DEFAULT = ['You', 'Partner', 'Friend 1', 'Friend 2'];
