// "I need help!": what to suggest for each kind of help and way of paying, and
// Medicare's list of home health agencies. (This file is the same in the web and
// mobile apps.)
import { LOCAL_HELP_URL } from './localHelpUrl';
import { planCovers } from './insurancePlans';

export const NEEDS = [
  { id: 'medical',   title: 'Nursing or therapy at home', hint: 'After a hospital stay, or for wounds, medicines or rehab' },
  { id: 'daily',     title: 'Help with daily care',       hint: 'Bathing, dressing, meals and staying safe' },
  { id: 'break',     title: 'A break for me',             hint: 'Someone to step in for a few hours or days' },
  { id: 'volunteer', title: 'A volunteer',                hint: 'Visits, rides and errands, often free' },
  { id: 'unsure',    title: "I'm not sure",               hint: 'Talk to someone who can work it out with you' },
];

export const COVERAGE = [
  ['medicare', 'Medicare'], ['advantage', 'Medicare Advantage'], ['medicaid', 'Medicaid'],
  ['private', 'Other insurance'], ['va', 'VA (veterans)'],
];

/** The ways of paying we can tell from someone's saved plans and cards. */
export function coverageOf(recipient) {
  const found = new Set();
  const words = [...(recipient?.insurancePlans || []), ...(recipient?.insuranceCards || []).map(c => [c.insurer, c.planName, c.planType].join(' '))];
  for (const w of words) {
    const covers = planCovers(w); // a plan found by searching says what kind it is
    if (covers) { covers.forEach(c => found.add(c)); continue; }
    if (/advantage|part c\b/i.test(w) || w === 'humana') found.add('advantage');
    else if (/medicaid|medi-?cal\b/i.test(w)) found.add('medicaid');
    else if (/medigap|supplement|medicare/i.test(w)) found.add('medicare');
    else if (/champva|veteran|\bVA\b/.test(w)) found.add('va');
    else if (w.trim() && !/dental|vision|prescription|part d\b/i.test(w)) found.add('private');
  }
  // A Medicare Advantage plan is used in place of Original Medicare
  if (found.has('advantage')) found.delete('medicare');
  return COVERAGE.map(([id]) => id).filter(id => found.has(id));
}

/** The plan to name on the phone, and the number to call about it. Never the member number. */
export function planContact(recipient, coverage) {
  const cards = (recipient?.insuranceCards || []).filter(c => coverageOf({ insuranceCards: [c] }).some(k => coverage.includes(k)));
  // The plan that decides the network comes first
  const card = cards.find(c => coverageOf({ insuranceCards: [c] }).includes('advantage')) || cards[0];
  if (!card) return null;
  const insurer = card.insurer || '', planName = card.planName || '';
  const within = (a, b) => a.toLowerCase().includes(b.toLowerCase());
  // Don't say "Humana Humana Gold Plus"
  const name = within(insurer, planName) ? insurer : within(planName, insurer) ? planName : `${insurer} ${planName}`;
  const phones = card.phones || [];
  const phone = phones.find(p => /member|customer|service/i.test(p.label || '')) || phones[0];
  return { name, phone: phone?.number || '' };
}

export const hasDementia = r => (r?.conditions || []).some(c => /dementia|alzheimer|lewy/i.test(String(c?.name || c)));

// ── What may pay for it ──────────────────────────────────────────────────────
const PAYS = {
  medical: {
    medicare: 'Medicare can cover part-time nursing and therapy at home when a doctor orders it and leaving home is very hard. Covered visits usually cost nothing.',
    advantage: "Your plan must cover what Medicare covers at home, but it may need approval first and only pay for agencies in its network.",
    medicaid: 'Medicaid covers home health care when a doctor orders it. Your state decides the details.',
    private: 'Many plans cover nursing and therapy at home after an illness or hospital stay. Most need approval first.',
    va: 'The VA can arrange skilled care at home for veterans who are enrolled and need it. Ask their VA care team.',
  },
  daily: {
    medicare: "Medicare doesn't pay for help with bathing, meals or housekeeping when that's the only help needed. It can cover a part-time aide alongside nursing or therapy.",
    advantage: 'Some plans include a few hours of in-home help as an extra. Call your plan and ask about "in-home support."',
    medicaid: 'Most states have Medicaid programs that pay for daily care at home. Some can even pay a relative. There may be a waiting list, so ask early.',
    private: 'Health insurance rarely pays for daily care. Long-term care insurance often does, so check for a policy.',
    va: 'Veterans who need help with daily care may qualify for a home aide through the VA.',
  },
  break: {
    medicare: "Medicare doesn't usually pay for breaks for caregivers, apart from people in hospice care and some with dementia.",
    advantage: 'Some plans include respite care (a break for you) as an extra. Call your plan and ask.',
    medicaid: 'Many state Medicaid programs pay for respite care, a break for you. Ask what your state offers.',
    private: 'Health insurance rarely pays for breaks. Long-term care insurance sometimes does.',
    va: 'The VA offers respite care, at home or somewhere else, for veterans who qualify.',
  },
  volunteer: {},
};
PAYS.unsure = PAYS.daily;

/** [{ id, label, text }] for the chosen ways of paying. */
export function whoPays(need, coverage, recipient) {
  const lines = COVERAGE.filter(([id]) => coverage.includes(id) && PAYS[need][id]).map(([id, label]) => ({ id, label, text: PAYS[need][id] }));
  if (need !== 'medical' && need !== 'volunteer' && coverage.includes('medicare') && hasDementia(recipient)) {
    lines.push({ id: 'guide', label: 'Medicare and dementia', text: "Medicare's GUIDE program gives some people with dementia a care guide and up to $2,500 a year for breaks for their caregiver. Call 1-800-MEDICARE (1-800-633-4227) to find a clinic that takes part." });
  }
  return lines;
}

// ── People who find local help for you ───────────────────────────────────────
const ORGS = {
  eldercare: { name: 'Eldercare Locator', text: "A free government service. Tell them your ZIP code and what you need, and they'll connect you with your local agency on aging.", phone: '18006771116', url: 'https://eldercare.acl.gov/home' },
  nvcn:      { name: 'National Volunteer Caregiving Network', text: 'A map of about 1,000 local programs whose volunteers visit, drive and run errands.', url: 'https://nvcnetwork.org/wp/index.php/program-map-2/', cta: 'Open the map' },
  arch:      { name: 'ARCH Respite Locator', text: 'Search by state for programs that give caregivers a break, and ways to pay for it.', url: 'https://archrespite.org/caregiver-resources/respitelocator/', cta: 'Search' },
  va:        { name: 'VA Caregiver Support Line', text: 'For anyone caring for a veteran. They can explain home aides, respite and training.', phone: '18552603274', url: 'https://www.caregiver.va.gov/' },
  medicaid:  { name: 'Your state Medicaid office', text: 'Ask about "home and community-based services" and how to apply.', url: 'https://www.medicaid.gov/about-us/where-can-people-get-help-medicaid-chip', cta: 'Find your state' },
  ship:      { name: 'SHIP Medicare counselors', text: "Free, unbiased help understanding what Medicare or your plan will pay for. They don't sell insurance.", phone: '18778392675', url: 'https://www.shiphelp.org/' },
  alz:       { name: "Alzheimer's Association", text: 'Call any time, day or night, for advice and local dementia support.', phone: '18002723900', url: 'https://www.alz.org/help-support/resources/helpline' },
  help211:   { name: '211', text: 'Free and confidential. They know local charities, meals, rides and help with bills.', phone: '211', url: 'https://www.211.org/' },
};

export function organizations(need, coverage, recipient) {
  const medicare = coverage.includes('medicare') || coverage.includes('advantage');
  const ids = need === 'volunteer' ? ['nvcn', 'eldercare', 'help211'] : [
    coverage.includes('va') && 'va',
    need === 'break' && 'arch',
    'eldercare',
    hasDementia(recipient) && 'alz',
    coverage.includes('medicaid') && 'medicaid',
    medicare && 'ship',
    need !== 'medical' && 'nvcn',
    need !== 'medical' && 'help211',
  ].filter(Boolean);
  return ids.map(id => ({ id, ...ORGS[id] }));
}

/** What to say on the phone. Only the plan's name, never whose it is or a member number. */
export function script(need, coverage, plan) {
  const names = COVERAGE.filter(([id]) => coverage.includes(id)).map(([, words]) => words.replace(' (veterans)', ' benefits').replace('Other insurance', 'private insurance'));
  const pay = plan?.name || new Intl.ListFormat('en').format(names);
  const asks = {
    medical: ['Do you serve my ZIP code, and how soon could someone start?', pay && (coverage.includes('advantage') || coverage.includes('private') ? `Do you take ${pay}, and are you in network?` : `Do you take ${pay}?`), 'What will we have to pay ourselves?', "What do you need from the doctor?", 'Do you check the background of everyone who comes to the home?'],
    daily: ['I need help at home with things like bathing, dressing and meals. What is available near me?', pay && `We have ${pay}. Is there a program that would pay for this?`, 'Is there a waiting list, and can we join it today?', 'Are the aides licensed or certified, and background-checked?'],
    break: ["I'm a caregiver and I need a break. What respite care is available near me?", pay && `We have ${pay}. Is there a program that would pay for this?`, 'How soon could someone start, even for a few hours?', 'Are the people who step in trained and background-checked?'],
    volunteer: ['Do you have volunteers in my ZIP code?', 'Do your volunteers have background checks and training?', 'What can they help with, and what can they not do?', 'Is there a cost or a waiting list?'],
  };
  asks.unsure = ["I'm caring for someone at home and I need more help. Where should I start?", pay && `We have ${pay}. What might that pay for?`, 'Is there someone who can visit and work out what we need?'];
  return asks[need].filter(Boolean);
}

// ── Home health agencies ─────────────────────────────────────────────────────
export const zipOf = text => /^\s*(\d{5})(-?\d{4})?\s*$/.exec(text || '')?.[1] || '';
const OFFERS = ['Nursing', 'Home aide', 'Physical therapy', 'Occupational therapy', 'Speech therapy', 'Social worker'];

/** { updated, total, agencies } for a ZIP code. Only its first 3 digits leave the device. */
export async function findAgencies(zip) {
  const res = await fetch(`${LOCAL_HELP_URL}/${zip.slice(0, 3)}.json`);
  // An area with no agencies has no file, and the website then answers with a page
  const json = (res.headers.get('content-type') || '').includes('json');
  if (res.status === 404 || (res.ok && !json)) return { total: 0, agencies: [] };
  if (!res.ok) throw new Error(`Local help answered ${res.status}`);
  const file = await res.json();
  const here = file.zips[zip];
  return {
    updated: file.updated, total: here?.total || 0,
    agencies: (here?.ids || []).map(id => ({ id, ...file.agencies[id], offers: OFFERS.filter((_, i) => file.agencies[id].offers[i] === '1') })),
  };
}

export function fmtPhone(p) {
  const d = (p || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : p;
}
