import { DoctorMedicine } from '../types/clinical';

export const isActiveMedicine = (medicine: DoctorMedicine, today = new Date()): boolean => {
  if (medicine.status !== 'Active') return false;
  if (!medicine.endDate) return true;

  const endDate = new Date(`${medicine.endDate}T23:59:59`);
  return endDate >= today;
};
