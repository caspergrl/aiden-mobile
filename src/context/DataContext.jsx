import { createContext, useContext, useState } from 'react';
import { RECIPIENTS, APPOINTMENTS, DOCTORS } from '../data/recipients';

const RECIPIENT_COLORS = [
  { color: '#c87070', light: '#f0dede' }, // rose
  { color: '#6080a8', light: '#dde8f6' }, // blue
  { color: '#6a9a7a', light: '#ddf0e6' }, // sage
  { color: '#a07898', light: '#ecdde8' }, // mauve
  { color: '#c8945a', light: '#f0e0cc' }, // amber
];

export function recipientColorPair(id) {
  return RECIPIENT_COLORS[(id - 1) % RECIPIENT_COLORS.length];
}

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [recipients, setRecipients] = useState(RECIPIENTS);
  const [appointments, setAppointments] = useState(APPOINTMENTS);
  const [doctors, setDoctors] = useState(DOCTORS);

  function addRecipient(fields) {
    const id = Date.now();
    setRecipients(prev => [...prev, {
      id,
      name: fields.name,
      nickname: fields.nickname || fields.name.split(' ')[0],
      relationship: fields.relationship,
      age: fields.dob ? new Date().getFullYear() - new Date(fields.dob).getFullYear() : null,
      dob: fields.dob || '',
      email: fields.email || '',
      address: fields.address || '',
      conditions: [],
      allergies: fields.allergies ?? [],
      medications: [],
      notes: '',
      insurancePlans: [],
    }]);
  }

  function updateRecipient(id, fields) {
    setRecipients(prev => prev.map(r => r.id === id ? { ...r, ...fields } : r));
  }

  function addDoctor(fields) {
    setDoctors(prev => [...prev, { id: 'd' + Date.now(), ...fields }]);
  }

  function removeDoctor(id) {
    setDoctors(prev => prev.filter(d => d.id !== id));
  }

  function updateDoctor(id, fields) {
    setDoctors(prev => prev.map(d => d.id === id ? { ...d, ...fields } : d));
  }

  function addAppointment(fields) {
    const id = 'a' + Date.now();
    setAppointments(prev => [...prev, { id, ...fields }]);
  }

  function updateAppointment(id, fields) {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...fields } : a));
  }

  function deleteAppointment(id) {
    setAppointments(prev => prev.filter(a => a.id !== id));
  }

  return (
    <DataContext.Provider value={{
      recipients, addRecipient, updateRecipient,
      appointments, addAppointment, updateAppointment, deleteAppointment,
      doctors, addDoctor, removeDoctor, updateDoctor,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
