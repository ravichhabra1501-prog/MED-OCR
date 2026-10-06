import { DoctorMedicine, Patient } from '../types/clinical';
import { DOCTOR_PANEL_MEDICINES, DOCTOR_PANEL_PATIENTS } from '../data/doctorPanelSeed';
import { MOCK_PATIENTS, MOCK_USERS } from '../data/mockClinicalData';
import { isActiveMedicine } from '../utils/medicines';

export interface PageParams {
  page?: number;
  limit?: number;
}

export interface PatientQuery extends PageParams {
  search?: string;
  status?: Patient['status'] | 'all';
}

export interface MedicineQuery extends PageParams {
  search?: string;
  patientId?: string;
  medicine?: string;
  status?: DoctorMedicine['status'] | 'all';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

const normalize = (value: string | undefined) => value?.trim().toLowerCase() || '';

const doctorOwnsPatient = (patient: Patient, doctorId: string) =>
  patient.assignedDoctorId === doctorId ||
  (!patient.assignedDoctorId && patient.primaryPhysician === MOCK_USERS.find((user) => user.id === doctorId)?.name);

const allPatients = [...MOCK_PATIENTS, ...DOCTOR_PANEL_PATIENTS.filter(
  (seeded) => !MOCK_PATIENTS.some((existing) => existing.id === seeded.id),
)];

const paginate = <T>(records: T[], params: PageParams): PaginatedResult<T> => {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
  const totalPages = Math.max(1, Math.ceil(records.length / limit));
  const safePage = Math.min(page, totalPages);
  return {
    data: records.slice((safePage - 1) * limit, safePage * limit),
    pagination: { page: safePage, limit, total: records.length, totalPages },
  };
};

export const getDoctorPatients = (doctorId: string, query: PatientQuery = {}): PaginatedResult<Patient> => {
  const search = normalize(query.search);
  const records = allPatients.filter((patient) => {
    if (!doctorOwnsPatient(patient, doctorId)) return false;
    if (query.status && query.status !== 'all' && patient.status !== query.status) return false;
    return !search || [patient.name, patient.id, patient.phone, patient.email].some((value) => normalize(value).includes(search));
  });
  return paginate(records, query);
};

export const getDoctorActiveMedicines = (doctorId: string, query: MedicineQuery = {}): PaginatedResult<DoctorMedicine> => {
  const assignedPatientIds = new Set(
    allPatients.filter((patient) => doctorOwnsPatient(patient, doctorId)).map((patient) => patient.id),
  );
  const search = normalize(query.search);
  const records = DOCTOR_PANEL_MEDICINES.filter((medicine) => {
    if (!assignedPatientIds.has(medicine.patientId) || !isActiveMedicine(medicine)) return false;
    if (query.status && query.status !== 'all' && medicine.status !== query.status) return false;
    if (query.patientId && query.patientId !== 'all' && medicine.patientId !== query.patientId) return false;
    if (query.medicine && query.medicine !== 'all' && medicine.name !== query.medicine) return false;
    return !search || normalize(medicine.patientName).includes(search) || normalize(medicine.name).includes(search);
  });
  return paginate(records, query);
};
