// Adding medications from photos of a list or bottle labels: asking the server
// to read them, and comparing what it read with what Aiden already has.
// (This file is the same in the web and mobile apps.)
import { getFunctions, httpsCallable } from 'firebase/functions';
import { toBase64 } from './insuranceCard';
import { alike } from './epicRecords';

export const MAX_PHOTOS = 4;
export const FREQUENCIES = ['Once daily', 'Twice daily', 'Three times daily', 'Every morning', 'Every evening', 'Every bedtime', 'As needed', 'Weekly', 'Other'];
const MAX_TOTAL = 6.5 * 1024 * 1024; // what one request can carry

/** Reads the photos (JPEG blobs). Returns { isList, personName, medications }; saves nothing. */
export async function readMedicationPhotos(blobs) {
  if (blobs.reduce((n, b) => n + b.size, 0) > MAX_TOTAL) throw Object.assign(new Error(), { code: 'too-big' });
  const photos = await Promise.all(blobs.map(async b => ({ mediaType: 'image/jpeg', base64: await toBase64(b) })));
  const { data } = await httpsCallable(getFunctions(), 'parseMedicationsImage', { timeout: 120000 })({ photos });
  return data;
}

const words = s => (s || '').toLowerCase().split(/[^\p{L}]+/u).filter(w => w.length > 1);

/** True when the name on the list is somebody else's. No name on it is fine. */
export function forSomeoneElse(personName, recipient) {
  const written = words(personName);
  const theirs  = [...words(recipient.name), ...words(recipient.nickname)];
  return written.length > 0 && theirs.length > 0 && !written.some(w => theirs.includes(w));
}

const norm = s => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const nameKey = s => norm(s).replace(/\b(oral|tablets?|tabs?|capsules?|caps?)\b/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const doseKey = s => norm(s).replace(/\s+/g, ''); // "5mg" and "5 mg" are the same
const details = list => list.filter(Boolean).join(' · ');
export const medDetail = m => details([m.dosage, m.frequency !== 'Other' && m.frequency]);
const PART_NAMES = { name: 'name', dosage: 'dosage', frequency: 'schedule', instructions: 'instructions' };
const listed = names => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/**
 * What could be saved. `found` is what was read (each with a `key`), `mine` is
 * every medication the person already has in Aiden, stopped ones included.
 * Anything hard to read, possibly a duplicate, or that would change a
 * medication already there starts unticked.
 */
export function photoPlan(found, mine) {
  const named = new Set(); // one medication in Aiden is never matched twice
  const sameName = (x, m) => !!m.name && nameKey(x.name) === nameKey(m.name);
  const sameDose = (x, m) => doseKey(x.dosage) === doseKey(m.dosage);
  // Exact matches first, so a list with two strengths of one medicine can't
  // claim the wrong one
  const exact = new Map();
  for (const m of found) {
    const x = mine.find(y => y.active !== false && !named.has(y.id) && sameName(y, m) && sameDose(y, m));
    if (x) { exact.set(m.key, x); named.add(x.id); }
  }
  const items = [];
  const already = [];
  const stopElsewhere = [];
  for (const m of found) {
    const { key, name, dosage, frequency, instructions, prescribingDoctor = '', otherNames = [], stop, unclear = [] } = m;
    const left = mine.filter(x => sameName(x, m) && !named.has(x.id));
    const same = exact.get(key) || left.find(x => x.active !== false) || left[0];
    const base = { key, med: m, label: name || "Name couldn't be read", detail: medDetail(m), instructions, canTick: !!name };
    const hard = unclear.length ? `Hard to read: ${listed(unclear.map(u => PART_NAMES[u]))}. Check it and tap Edit.` : '';

    if (stop) {
      if (same && same.active !== false) {
        named.add(same.id);
        items.push({ ...base, checked: false, note: 'The list says to stop this one. Check the box to mark it as stopped.', op: { type: 'update', id: same.id, data: { active: false } } });
      } else if (!same) stopElsewhere.push(name || 'one that couldn’t be read');
      continue;
    }
    if (same) {
      named.add(same.id);
      // Only what the list states can differ: a blank there isn't a change
      const data = {};
      if (dosage && !sameDose(same, m)) data.dosage = dosage;
      if (frequency && norm(frequency) !== norm(same.frequency)) data.frequency = frequency;
      const newSteps = instructions && !norm(same.notes).includes(norm(instructions));
      const schedule = newSteps && frequency === 'Other'; // the words are the schedule
      if (same.active === false) data.active = true;
      if (!Object.keys(data).length && !schedule) { already.push(name); continue; }
      if (newSteps) data.notes = [same.notes, instructions].filter(Boolean).join('; ');
      items.push({
        ...base, checked: false, op: { type: 'update', id: same.id, data },
        note: [hard, same.active === false
          ? 'Marked as stopped in Aiden. Check the box to start it again.'
          : `Aiden has ${medDetail(same) || 'no dosage'}. Check the box to change it.`].filter(Boolean).join(' '),
      });
      continue;
    }
    const near = mine.find(x => [name, ...otherNames].some(n => n && alike(x.name, n)));
    items.push({
      ...base, checked: !!name && !unclear.length && !near,
      note: [hard, near && (near.active === false
        ? `May be the same as ${near.name}, which is marked as stopped in Aiden.`
        : `May be the same as ${details([near.name, near.dosage])}, which is already in Aiden.`)].filter(Boolean).join(' '),
      // No times: the list rarely gives a clock time, and a guess could become a reminder
      op: { type: 'add', data: { name, dosage, frequency, times: [], prescribingDoctor, notes: instructions, refillDate: '', active: true } },
    });
  }
  return { items, already, stopElsewhere };
}
