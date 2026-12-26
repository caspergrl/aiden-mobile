// ── Transportation for events ──────────────────────────────────────────────────
// Saved on an event as `transport`, in the same shape the web app uses
// (aiden-web/src/components/TransportSection.jsx). Keep the two in sync.

// { needed, mobilityNeeds, duration, notes, customProvider: null | { name, contact } }
export const EMPTY_TRANSPORT = { needed: false, mobilityNeeds: 'none', duration: '', notes: '', customProvider: null };

export const RIDE_NEEDS = [
  { value: 'none',       label: 'No special requirements' },
  { value: 'walker',     label: 'Uses a walker or cane' },
  { value: 'wheelchair', label: 'Requires wheelchair-accessible vehicle' },
  { value: 'companion',  label: 'Needs a companion during travel' },
];

export const DURATIONS = ['30 min', '1 hour', '1.5 hours', '2 hours', '2–3 hours', '3+ hours'];

const GOGO = '1-855-464-6872';
const uber = desc => ({ name: 'Uber', desc, url: 'https://www.uber.com', cta: 'Open Uber' });
const lyft = desc => ({ name: 'Lyft', desc, url: 'https://www.lyft.com', cta: 'Open Lyft' });
const gogo = desc => ({ name: 'GoGoGrandparent', desc, url: 'https://gogograndparent.com', cta: 'Learn more', phone: GOGO });
const nemt = desc => ({ name: 'Medical transport (NEMT)', desc, url: 'https://www.nadtc.org/resources/', cta: 'Find providers' });

export const RIDE_OPTIONS = {
  none: [
    uber('Book a ride on demand or schedule in advance.'),
    lyft('Schedule rides up to 7 days ahead.'),
    gogo('Book rides by phone. No smartphone required.'),
  ],
  walker: [
    uber('Standard rides. Can fit a folded walker.'),
    lyft('Standard rides. Schedule in advance.'),
    gogo('Book rides by phone.'),
    nemt('Non-emergency rides, often covered by Medicare or Medicaid.'),
  ],
  wheelchair: [
    { name: 'Uber WAV', desc: 'Wheelchair-accessible vehicles via Uber.', url: 'https://www.uber.com/us/en/ride/uberwav/', cta: 'Book Uber WAV' },
    { name: 'Lyft Wheelchair', desc: 'Wheelchair-accessible vehicles via Lyft.', url: 'https://www.lyft.com/accessibility', cta: 'Book Lyft WAV' },
    nemt('Non-emergency rides, often covered by Medicare or Medicaid.'),
    { name: 'Local paratransit', desc: 'Contact your local transit agency or call 211.', url: 'https://www.nadtc.org/about/what-is-transportation/', cta: 'Learn more', phone: '211' },
  ],
  companion: [
    gogo('Supports traveling with a companion.'),
    nemt('Non-emergency rides with companion seating.'),
    { name: 'Eldercare Locator', desc: 'Find local senior transport services.', url: 'https://eldercare.acl.gov', cta: 'Search services', phone: '1-800-677-1116' },
  ],
};

export const rideNeedLabel = t => RIDE_NEEDS.find(n => n.value === t?.mobilityNeeds)?.label || 'Transport arranged';

/** What a care recipient's profile suggests they need for a ride. */
export function suggestRideNeed(recipient) {
  if (!recipient) return 'none';
  const mobility = [].concat(recipient.mobility || []);
  if (recipient.wheelchairTransport === 'needs' || mobility.includes('wheelchair')) return 'wheelchair';
  const c = (recipient.conditions || []).join(' ').toLowerCase();
  if (/wheelchair|cerebral palsy|multiple sclerosis|paraplegia|amputat/.test(c)) return 'wheelchair';
  if (/alzheimer|dementia|down syndrome|cognitive|memory/.test(c)) return 'companion';
  if (mobility.includes('walker') || /parkinson|stroke|arthritis|osteo|hip fracture|walker|cane|fall risk/.test(c)) return 'walker';
  return 'none';
}

export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
export const isPhone = v => /^\+?[\d\s\-().]{7,}$/.test(String(v || '').trim());

function longDate(ds) {
  return new Date(ds + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

/** The request a caregiver can send to their own ride provider. */
export function rideRequest({ transport, event }) {
  const need = RIDE_NEEDS.find(n => n.value === transport.mobilityNeeds)?.label;
  return [
    `Hi ${transport.customProvider?.name?.trim() || 'Transportation Provider'},`,
    '',
    "I'm arranging transportation for the following medical appointment and would like to confirm availability.",
    '',
    event.recipientName && `Patient: ${event.recipientName}`,
    event.date && `Date: ${longDate(event.date)}`,
    event.time && `Time: ${event.time}`,
    transport.duration && `Approximate duration: ${transport.duration}`,
    event.location && `Location: ${event.location}`,
    event.doctor && `Doctor / Provider: ${event.doctor}`,
    need && transport.mobilityNeeds !== 'none' && `Mobility requirements: ${need}`,
    transport.notes && `Notes: ${transport.notes}`,
    '',
    'Please confirm this booking at your earliest convenience.',
    '',
    'Sent via Aiden',
  ].filter(l => l === '' || l).join('\n');
}
