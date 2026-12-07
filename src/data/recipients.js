export const C = {
  bg: '#f5f0ee',
  card: '#ffffff',
  text: '#2d2420',
  muted: '#7a7070',
  mutedLight: '#b0a8a4',
  border: '#ede8e5',
  rose: '#c87070',
  roseLight: '#f0dede',
  blue: '#6080a8',
  blueLight: '#dde8f6',
  sage: '#6a9a7a',
  peach: '#d8905a',
  coral: '#c85858',
};

export function recipientColor(id) { return id === 1 ? C.rose : C.blue; }
export function recipientLightColor(id) { return id === 1 ? C.roseLight : C.blueLight; }
export function initials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}
export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export const RECIPIENTS = [
  {
    id: 1,
    name: 'Margaret Reynolds',
    nickname: 'Mom',
    relationship: 'Mother',
    age: 78,
    dob: '1948-03-14',
    email: 'margaret@example.com',
    address: '142 Elm Street, Palo Alto, CA 94301',
    conditions: ['Type 2 Diabetes', 'Mild Cognitive Impairment', 'Hypertension'],
    allergies: ['Penicillin'],
    medications: ['Metformin 500mg', 'Lisinopril 10mg', 'Aricept 10mg', 'Aspirin 81mg'],
    notes: 'Mom prefers her medications with breakfast. She gets anxious about appointments — give her 2 days notice. She responds well to music from the 60s. Keep a consistent daily routine.',
    insurancePlans: ['medicare', 'aetna'],
  },
  {
    id: 2,
    name: 'Thomas Reynolds',
    nickname: 'Dad',
    relationship: 'Father',
    age: 81,
    dob: '1945-07-22',
    email: 'thomas@example.com',
    address: '142 Elm Street, Palo Alto, CA 94301',
    conditions: ["Parkinson's Disease", 'Chronic Back Pain'],
    allergies: [],
    medications: ['Carbidopa-Levodopa 25-100mg', 'Ropinirole 2mg', 'Gabapentin 300mg'],
    notes: "Dad has the most energy in the mornings — schedule important things before noon. He's proud and doesn't like to feel like a burden. Frame help as 'doing things together'.",
    insurancePlans: ['medicare', 'unitedhealth'],
  },
];

export const DOCTORS = [
  { id: 'd1', recipientId: 1, name: 'Dr. Sarah Chen', specialty: 'Endocrinology', phone: '(555) 234-5678', notes: 'Manages diabetes — quarterly A1C checks' },
  { id: 'd2', recipientId: 1, name: 'Dr. Michael Park', specialty: 'Neurology', phone: '(555) 345-6789', notes: 'MCI monitoring — 6-month follow-ups' },
  { id: 'd3', recipientId: 2, name: 'Dr. James Liu', specialty: 'Neurology', phone: '(555) 456-7890', notes: "Parkinson's specialist — monthly check-ins" },
  { id: 'd4', recipientId: 2, name: 'Dr. Emily Santos', specialty: 'Pain Management', phone: '(555) 567-8901', notes: 'Back pain — PT referrals' },
];

export const APPOINTMENTS = [
  { id: 'a1', recipientId: 1, title: 'Endocrinology check-up', date: '2026-12-15', time: '10:00 AM', doctor: 'Dr. Sarah Chen', location: 'Stanford Medical Center' },
  { id: 'a2', recipientId: 1, title: 'Memory assessment', date: '2027-01-08', time: '2:00 PM', doctor: 'Dr. Michael Park', location: 'UCSF Memory Center' },
  { id: 'a3', recipientId: 2, title: "Parkinson's follow-up", date: '2026-12-20', time: '11:30 AM', doctor: 'Dr. James Liu', location: 'Kaiser Neurology' },
  { id: 'a4', recipientId: 2, title: 'Pain management review', date: '2027-01-15', time: '3:00 PM', doctor: 'Dr. Emily Santos', location: 'Pain Clinic' },
];

export const INSURANCE_INFO = {
  medicare: { name: 'Medicare', shortName: 'MCR', color: '#4a7ab0', emoji: '🔵', phone: '1-800-633-4227' },
  aetna: { name: 'Aetna Supplemental', shortName: 'AETNA', color: '#c0392b', emoji: '🔴', phone: '1-800-872-3862' },
  unitedhealth: { name: 'UnitedHealthcare', shortName: 'UHC', color: '#1a6bb0', emoji: '🟦', phone: '1-800-842-3585' },
};

export const CAREGIVING_RECS = {
  'Type 2 Diabetes': [
    'Check blood sugar before meals and at bedtime',
    'Keep fast-acting glucose (juice, tablets) nearby at all times',
    'Watch for hypoglycemia: shakiness, sweating, confusion',
    'Encourage low-glycemic meals — avoid sugary drinks',
  ],
  'Mild Cognitive Impairment': [
    'Maintain a consistent daily routine',
    'Use simple, clear language and repeat calmly if needed',
    'Label frequently used items and keep them in the same place',
    'Encourage social activities and mentally stimulating games',
  ],
  "Parkinson's Disease": [
    'Medication timing is critical — set alarms',
    'Fall-proof the home: remove rugs, install grab bars',
    'Allow extra time for tasks — rushing increases fall risk',
    'Encourage daily movement and physical therapy exercises',
  ],
};
