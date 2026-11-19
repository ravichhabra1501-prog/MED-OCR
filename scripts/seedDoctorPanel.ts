import { DOCTOR_PANEL_MEDICINES, DOCTOR_PANEL_PATIENTS } from '../src/data/doctorPanelSeed';
import { MOCK_PATIENTS } from '../src/data/mockClinicalData';
import { isActiveMedicine } from '../src/utils/medicines';

const uniqueById = <T extends { id: string }>(records: T[]): T[] => {
  const seen = new Set<string>();
  return records.filter((record) => {
    if (seen.has(record.id)) return false;
    seen.add(record.id);
    return true;
  });
};

const patients = uniqueById(DOCTOR_PANEL_PATIENTS);
const medicines = uniqueById(DOCTOR_PANEL_MEDICINES);
const patientIds = new Set([...MOCK_PATIENTS.map((patient) => patient.id), ...patients.map((patient) => patient.id)]);
const activeMedicines = medicines.filter((medicine) => isActiveMedicine(medicine));

if (patients.length < 45 || patients.length > 55) {
  throw new Error(`Expected 45-55 seeded patients, found ${patients.length}.`);
}

if (new Set(patients.map((patient) => patient.email)).size !== patients.length) {
  throw new Error('Seed patients must have unique email keys.');
}

if (new Set(patients.map((patient) => patient.phone)).size !== patients.length) {
  throw new Error('Seed patients must have unique phone keys.');
}

if (patients.some((patient) => !medicines.some((medicine) => medicine.patientId === patient.id))) {
  throw new Error('Every seeded patient must have at least one medicine.');
}

if (medicines.some((medicine) => !patientIds.has(medicine.patientId))) {
  throw new Error('Every seeded medicine must reference a seeded patient.');
}

console.log(`Seeded ${patients.length} idempotent doctor-panel patients (upsert key: id/email).`);
console.log(`Seeded ${medicines.length} idempotent medicines (${activeMedicines.length} active).`);
console.log('The app uses this deterministic seed module as its mock persistence layer; re-running it is safe.');
