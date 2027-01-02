// Searching for an insurance plan. (This file is the same in the web and mobile apps.)
//
// A chosen plan is saved as text in the recipient's `insurancePlans`, such as
//   "HumanaChoice H5216-203 (PPO) · Medicare Advantage"
// or as one of the four plans Aiden explains in detail: 'medicare', 'medicaid',
// 'humana' and 'bcbs'. Anything else there was typed in by someone.
import { PLANS_URL } from './localHelpUrl';

const DOT = ' · ';
const KINDS = {
  medicare:    { label: 'Original Medicare',              covers: ['medicare'] },
  advantage:   { label: 'Medicare Advantage',             covers: ['advantage'],             about: "A Medicare Advantage plan is used in place of Original Medicare. It usually has a network of doctors and may need approval before some care. Check that a provider is in the plan's network before booking." },
  dual:        { label: 'Medicare Advantage with Medicaid', covers: ['advantage', 'medicaid'], about: "This kind of plan is for people who have both Medicare and Medicaid. It usually has a network of doctors, low costs, and often a care coordinator. Ask the plan who that is." },
  partd:       { label: 'Medicare Part D',                covers: ['medicare'],              about: "A Part D plan pays toward prescriptions for people with Medicare. Each plan has its own list of covered drugs, and it can change every year." },
  cost:        { label: 'Medicare Cost plan',             covers: ['medicare'],              about: "A Medicare Cost plan has its own network, but Original Medicare can still pay for covered care outside it." },
  supplement:  { label: 'Medicare Supplement',            covers: ['medicare'],              about: "A Medicare Supplement (Medigap) plan helps pay costs that Original Medicare leaves, such as deductibles and coinsurance. It's used along with Original Medicare." },
  medicaid:    { label: 'Medicaid',                       covers: ['medicaid'] },
  marketplace: { label: 'HealthCare.gov plan',            covers: ['private'],               about: "A plan bought through HealthCare.gov or directly from the insurer. It usually has a network, and some care needs approval first." },
  health:      { label: 'Health insurance',               covers: ['private'],               about: "What's covered depends on the exact plan. Its Summary of Benefits lists the costs, and the number on the back of the card can confirm what's covered." },
  military:    { label: 'Military health plan',           covers: ['private'],               about: "For service members, retirees and their families. The regional contractor can explain what's covered and which referrals are needed." },
  va:          { label: 'VA benefits',                    covers: ['va'],                    about: "For veterans and some family members. Their VA care team can explain what's covered, including help at home." },
  dental:      { label: 'Dental plan',                    covers: [],                        about: "Helps pay for dental care. Check the yearly limit and whether the dentist is in the network." },
  vision:      { label: 'Vision plan',                    covers: [],                        about: "Helps pay for eye exams and glasses. Check which offices are in the network." },
  longterm:    { label: 'Long-term care insurance',       covers: [],                        about: "Can pay for help at home, assisted living or a nursing home. Call to ask what starts the benefits, how long the waiting period is, and what paperwork they need." },
};
const BUILT_IN = {
  medicare: ['Medicare', 'medicare'], medicaid: ['Medicaid', 'medicaid'],
  humana: ['Humana Medicare Advantage', 'advantage'], bcbs: ['Blue Cross Blue Shield', 'health'],
};

// ── Reading a saved plan ──────────────────────────────────────────────────────
const kindOf = plan => {
  if (Object.hasOwn(BUILT_IN, plan)) return BUILT_IN[plan][1];
  const parts = String(plan || '').split(DOT);
  return parts.length > 1 ? Object.keys(KINDS).find(k => KINDS[k].label === parts[parts.length - 1]) : undefined;
};
export const planName = plan => {
  if (Object.hasOwn(BUILT_IN, plan)) return BUILT_IN[plan][0];
  return kindOf(plan) ? plan.split(DOT)[0] : String(plan || '');
};
/** "UnitedHealthcare · Medicare Advantage", or a note that someone typed it in. */
export const planDetail = plan => {
  const kind = kindOf(plan);
  if (!kind) return 'Added by you';
  return Object.hasOwn(BUILT_IN, plan) ? KINDS[kind].label : plan.split(DOT).slice(1).join(DOT);
};
/** What this kind of plan is, in plain words. */
export const planAbout = plan => KINDS[kindOf(plan)]?.about || "Aiden doesn't have details for this plan. The number on the back of the card can confirm what's covered.";
/** The ways of paying a plan counts as, or null if it was typed in. */
export const planCovers = plan => KINDS[kindOf(plan)]?.covers || null;

const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9$]+/g, ' ').trim();
/** Whether two names are the same plan, ignoring an ending such as "(PPO)". */
export const samePlanName = (a, b) => {
  const [x, y] = [a, b].map(n => plain(planName(n).replace(/\s*\([^()]*\)\s*$/, '')));
  return !!x && x === y;
};

const toValue = ([name, insurer, kind]) => [name, insurer && !plain(name).includes(plain(insurer)) && insurer, KINDS[kind].label].filter(Boolean).join(DOT);

// ── Plans and insurers found in every state ──────────────────────────────────
// Plans from a job have no public list, so those are found by insurer.
const entry = (value, also = '') => ({ value, also: plain(also), common: true });
const many = (kind, names) => names.map(n => { const [name, also] = n.split('|'); return entry(toValue([name, '', kind]), also); });
const COMMON = [
  entry('medicare', 'original medicare part a part b red white blue card'),
  entry('medicaid', "medi-cal medical assistance masshealth tenncare ahcccs apple health badgercare soonercare oregon health plan husky health first colorado green mountain care mainecare nj familycare med-quest kancare turquoise care star plus cardinal care healthy connections mo healthnet"),
  entry('humana', 'part c'),
  entry('bcbs', 'bcbs blue cross and blue shield'),
  ...many('health', ['Aetna|cvs', 'AmeriHealth', 'Anthem Blue Cross Blue Shield|bcbs elevance', 'Ambetter|centene', 'AvMed', 'Blue Shield of California', 'Capital Blue Cross', 'CareFirst BlueCross BlueShield|bcbs blue cross blue shield', 'CareSource', 'CDPHP', 'Cigna Healthcare', 'EmblemHealth|ghi hip', 'Excellus BlueCross BlueShield|bcbs blue cross blue shield', 'Federal Employee Program (FEP Blue)|fehb bcbs government', 'Florida Blue|bcbs', 'GEHA|fehb government', 'Geisinger Health Plan', 'Harvard Pilgrim Health Care', 'Health Net', 'Healthfirst', 'HealthPartners', 'Highmark|bcbs blue cross blue shield', 'Horizon Blue Cross Blue Shield of New Jersey|bcbs', 'Independence Blue Cross', 'Kaiser Permanente', 'Medica', 'Medical Mutual', 'Meritain Health|aetna', 'Moda Health', 'Molina Healthcare', 'MVP Health Care', 'Oscar Health', 'Oxford Health Plans|unitedhealthcare uhc', 'PacificSource', 'Premera Blue Cross', 'Priority Health', 'Providence Health Plan', 'Quartz', 'Regence|bcbs blue cross blue shield', 'Select Health', 'Sentara Health Plans|optima', 'Sharp Health Plan', 'Surest|unitedhealthcare uhc', 'Tufts Health Plan', 'UMR|unitedhealthcare uhc', 'UnitedHealthcare|uhc united healthcare', 'UPMC Health Plan', 'Wellmark Blue Cross Blue Shield|bcbs', 'Wellpoint', "Children's Health Insurance Program (CHIP)|schip", 'Indian Health Service|ihs']),
  ...many('supplement', ['A', 'B', 'C', 'D', 'F', 'G', 'K', 'L', 'M', 'N'].map(l => `Medigap Plan ${l}|medicare supplement supplemental`)),
  ...many('supplement', ['AARP Medicare Supplement from UnitedHealthcare|uhc medigap supplemental']),
  ...many('military', ['TRICARE|tricare prime select military', 'TRICARE For Life|military medicare']),
  ...many('va', ['VA health care|veterans affairs', 'CHAMPVA|veterans']),
  ...many('dental', ['Delta Dental', 'MetLife Dental', 'Guardian Dental', 'Cigna Dental', 'Aetna Dental', 'Humana Dental', 'United Concordia Dental']),
  ...many('vision', ['VSP Vision', 'EyeMed', 'Davis Vision', 'Spectera Vision|unitedhealthcare uhc']),
  ...many('longterm', ['Long-term care insurance|ltc nursing home genworth mutual of omaha john hancock']),
];

// ── Plans sold in one state ───────────────────────────────────────────────────
const loaded = {};
/** Resolves to { year, plans }. Only the state's two letters are sent. */
export function loadPlans(state) {
  if (!/^[A-Z]{2}$/.test(state || '')) return Promise.resolve({ year: '', plans: [] });
  return (loaded[state] ||= fetch(`${PLANS_URL}/${state}.json`).then(async res => {
    if (!res.ok || !/json/.test(res.headers.get('content-type') || '')) throw new Error('no list');
    const { year, plans } = await res.json();
    return { year, plans: plans.map(p => ({ value: toValue(p), also: plain(p[1]) })) };
  }).catch(e => { delete loaded[state]; throw e; }));
}

/** Plans whose name, insurer or kind has every word typed. Whole matches come first. */
export function searchPlans(query, statePlans = []) {
  const words = plain(query).split(' ').filter(Boolean);
  if (plain(query).length < 2) return [];
  const typed = words.join('');
  const scored = [];
  for (const p of [...COMMON, ...statePlans]) {
    const name = plain(planName(p.value));
    const joined = name.replace(/ /g, '');
    const text = ` ${name} ${plain(planDetail(p.value))} ${p.also}`;
    const starts = words.every(w => text.includes(` ${w}`));
    // "humana choice" and "united health care" are also written as one word
    if (!starts && !words.every(w => text.includes(w.length > 3 ? w : ` ${w}`))) continue;
    scored.push({ value: p.value, name, rank: joined === typed ? 0 : joined.startsWith(typed) ? (p.common ? 1 : 2) : !starts ? 5 : p.common ? 3 : 4 });
  }
  return scored.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, 'en', { numeric: true })).map(p => p.value);
}
