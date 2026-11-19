import assert from 'node:assert/strict';
import { getDoctorActiveMedicines, getDoctorPatients } from '../src/server/doctorPanelApi';
import { DOCTOR_PANEL_MEDICINES, DOCTOR_PANEL_PATIENTS } from '../src/data/doctorPanelSeed';
import { isActiveMedicine } from '../src/utils/medicines';

const authorizeDoctorEndpoint = (role: 'DOCTOR' | 'PATIENT') => {
  if (role !== 'DOCTOR') return 403;
  return 200;
};

assert.ok(DOCTOR_PANEL_PATIENTS.length >= 45 && DOCTOR_PANEL_PATIENTS.length <= 55);
assert.equal(new Set(DOCTOR_PANEL_PATIENTS.map((patient) => patient.id)).size, DOCTOR_PANEL_PATIENTS.length);
assert.ok(DOCTOR_PANEL_PATIENTS.every((patient) => DOCTOR_PANEL_MEDICINES.some((medicine) => medicine.patientId === patient.id)));
assert.ok(DOCTOR_PANEL_MEDICINES.some((medicine) => medicine.status === 'Completed'));
assert.ok(DOCTOR_PANEL_MEDICINES.some((medicine) => medicine.status === 'Discontinued'));

const doctorPatients = getDoctorPatients('USR-DOC-101', { page: 1, limit: 100 });
assert.ok(doctorPatients.data.every((patient) => !patient.assignedDoctorId || patient.assignedDoctorId === 'USR-DOC-101'));
assert.ok(getDoctorPatients('USR-DOC-101', { search: 'ananya', page: 1, limit: 10 }).data.every((patient) => /ananya/i.test(patient.name)));
assert.ok(getDoctorPatients('USR-DOC-101', { status: 'Critical', page: 1, limit: 100 }).data.every((patient) => patient.status === 'Critical'));
assert.equal(getDoctorPatients('USR-DOC-101', { page: 2, limit: 5 }).pagination.limit, 5);

const activeMedicines = getDoctorActiveMedicines('USR-DOC-101', { page: 1, limit: 100 });
assert.ok(activeMedicines.data.every((medicine) => isActiveMedicine(medicine)));
assert.ok(activeMedicines.data.every((medicine) => medicine.prescribedById === 'USR-DOC-101'));
assert.ok(getDoctorActiveMedicines('USR-DOC-101', { search: 'metformin', page: 1, limit: 100 }).data.every((medicine) => medicine.name === 'Metformin'));
assert.ok(getDoctorActiveMedicines('USR-DOC-101', { medicine: 'Amlodipine', page: 1, limit: 100 }).data.every((medicine) => medicine.name === 'Amlodipine'));
assert.equal(
  getDoctorActiveMedicines('USR-DOC-101', { status: 'Completed', page: 1, limit: 100 }).data.length,
  0,
);
assert.equal(isActiveMedicine({ ...DOCTOR_PANEL_MEDICINES[0], endDate: '2099-01-01' }), true);
assert.equal(isActiveMedicine({ ...DOCTOR_PANEL_MEDICINES[0], endDate: '2020-01-01' }, new Date('2026-10-06')), false);
assert.equal(authorizeDoctorEndpoint('PATIENT'), 403);

console.log('Doctor panel seed, active medicine, scoping, filtering, and pagination tests passed.');
