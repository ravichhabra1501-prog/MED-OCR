import { DoctorMedicine, Patient } from '../types/clinical';

type SeedPatient = Omit<Patient, 'mrn' | 'abhaId' | 'abhaAddress' | 'hospitalName' | 'insuranceScheme' | 'knownAllergies' | 'recentEncounters'> & {
  age: number;
  phone: string;
  email: string;
  address: string;
  registrationDate: string;
  assignedDoctorId: string;
  lastVisitDate: string;
  status: NonNullable<Patient['status']>;
};

const doctors = [
  {
    id: 'USR-DOC-101',
    name: 'Dr. Arvind Swaminathan, MD, DM',
    department: 'Department of Cardiology & CCU',
  },
  {
    id: 'USR-RAD-105',
    name: 'Dr. Rajeshwari Sengupta, MD, DNB',
    department: 'Diagnostic Radiology, CT & MRI',
  },
  {
    id: 'USR-DOC-112',
    name: 'Dr. Mehul Desai, MD',
    department: 'Department of Cardiology & CCU',
  },
  {
    id: 'USR-DOC-113',
    name: 'Dr. Kavita Menon, MD, DNB',
    department: 'Pulmonology & Respiratory Care',
  },
  {
    id: 'USR-DOC-114',
    name: 'Dr. Anirudh Mukherjee, MD',
    department: 'Department of Internal Medicine',
  },
  {
    id: 'USR-DOC-115',
    name: 'Dr. Farah Khan, MD',
    department: 'Endocrinology & Metabolic Care',
  },
];

const patientRows: Array<[string, number, Patient['gender'], string, string, string, string, string, NonNullable<Patient['status']>, string]> = [
  ['Ananya Iyer', 34, 'Female', 'O+', 'Bengaluru', 'Type 2 Diabetes Mellitus', '2026-01-12', '2026-09-28', 'Stable', 'USR-DOC-101'],
  ['Vivek Malhotra', 67, 'Male', 'B+', 'New Delhi', 'Hypertension and dyslipidemia', '2025-11-08', '2026-10-02', 'Under Observation', 'USR-DOC-101'],
  ['Meera Kulkarni', 52, 'Female', 'A-', 'Pune', 'Hypothyroidism', '2026-02-19', '2026-09-21', 'Stable', 'USR-DOC-101'],
  ['Sanjay Menon', 45, 'Male', 'AB+', 'Kochi', 'Asthma with allergic rhinitis', '2026-03-05', '2026-09-30', 'Stable', 'USR-RAD-105'],
  ['Kavya Reddy', 29, 'Female', 'A+', 'Hyderabad', 'Iron deficiency anaemia', '2026-04-11', '2026-09-25', 'Stable', 'USR-RAD-105'],
  ['Rohan Bhatia', 73, 'Male', 'O-', 'Chandigarh', 'Chronic kidney disease', '2025-10-22', '2026-10-01', 'Under Observation', 'USR-DOC-101'],
  ['Nandini Joshi', 41, 'Female', 'B-', 'Jaipur', 'Migraine and hypothyroidism', '2026-01-28', '2026-09-18', 'Stable', 'USR-RAD-105'],
  ['Harish Chandra', 80, 'Male', 'A+', 'Lucknow', 'Coronary artery disease', '2025-08-14', '2026-10-03', 'Critical', 'USR-DOC-101'],
  ['Pooja Deshpande', 36, 'Female', 'O+', 'Nagpur', 'Polycystic ovarian syndrome', '2026-05-02', '2026-09-22', 'Stable', 'USR-RAD-105'],
  ['Arjun Sethi', 58, 'Male', 'B+', 'Gurugram', 'Type 2 Diabetes Mellitus', '2025-12-16', '2026-09-29', 'Under Observation', 'USR-DOC-101'],
  ['Ishita Nair', 24, 'Female', 'AB-', 'Kochi', 'Asthma', '2026-02-07', '2026-09-20', 'Stable', 'USR-RAD-105'],
  ['Prakash Ghosh', 69, 'Male', 'O+', 'Kolkata', 'Essential hypertension', '2025-09-30', '2026-09-27', 'Stable', 'USR-DOC-101'],
  ['Shruti Verma', 47, 'Female', 'A+', 'Bhopal', 'Rheumatoid arthritis', '2026-01-19', '2026-09-24', 'Under Observation', 'USR-RAD-105'],
  ['Devendra Pillai', 61, 'Male', 'B-', 'Chennai', 'Benign prostatic hyperplasia', '2025-11-27', '2026-09-26', 'Stable', 'USR-DOC-101'],
  ['Aditi Saxena', 19, 'Female', 'O+', 'Noida', 'Viral fever, recovering', '2026-06-13', '2026-10-04', 'Stable', 'USR-RAD-105'],
  ['Mohanlal Yadav', 76, 'Male', 'AB+', 'Patna', 'Heart failure with preserved EF', '2025-07-08', '2026-10-02', 'Critical', 'USR-DOC-101'],
  ['Ritu Chawla', 55, 'Female', 'B+', 'Amritsar', 'Osteoarthritis', '2026-02-23', '2026-09-19', 'Stable', 'USR-RAD-105'],
  ['Faizan Qureshi', 33, 'Male', 'A-', 'Indore', 'Gastroesophageal reflux disease', '2026-03-17', '2026-09-23', 'Stable', 'USR-DOC-101'],
  ['Leela Krishnamurthy', 84, 'Female', 'O+', 'Mysuru', 'Atrial fibrillation', '2025-06-11', '2026-10-01', 'Under Observation', 'USR-DOC-101'],
  ['Adarsh Tiwari', 27, 'Male', 'B+', 'Varanasi', 'Allergic dermatitis', '2026-05-21', '2026-09-17', 'Stable', 'USR-RAD-105'],
  ['Mitali Roy', 63, 'Female', 'A+', 'Siliguri', 'Type 2 Diabetes Mellitus', '2025-12-02', '2026-09-30', 'Under Observation', 'USR-DOC-101'],
  ['Nikhil Prasad', 12, 'Male', 'O+', 'Ranchi', 'Childhood asthma', '2026-04-06', '2026-09-16', 'Stable', 'USR-RAD-105'],
  ['Sonal Bansal', 39, 'Female', 'AB+', 'Surat', 'Hypothyroidism', '2026-01-07', '2026-09-28', 'Stable', 'USR-RAD-105'],
  ['Yashwant Singh', 71, 'Male', 'B-', 'Jodhpur', 'Hypertension and angina', '2025-10-18', '2026-10-03', 'Critical', 'USR-DOC-101'],
  ['Neha Fernandes', 48, 'Female', 'A-', 'Panaji', 'Asthma and sinusitis', '2026-02-15', '2026-09-26', 'Stable', 'USR-RAD-105'],
  ['Tarun Kapoor', 8, 'Male', 'O+', 'Gurugram', 'Febrile illness, recovering', '2026-07-01', '2026-10-04', 'Stable', 'USR-RAD-105'],
  ['Bhavna Thakur', 57, 'Female', 'B+', 'Shimla', 'Osteoporosis', '2025-12-21', '2026-09-22', 'Under Observation', 'USR-DOC-101'],
  ['Kiran Bediya', 43, 'Female', 'AB-', 'Ahmedabad', 'Type 2 diabetes and neuropathy', '2026-03-29', '2026-09-29', 'Under Observation', 'USR-DOC-101'],
  ['Rakesh Sood', 65, 'Male', 'A+', 'Dehradun', 'Chronic obstructive pulmonary disease', '2025-11-14', '2026-09-27', 'Stable', 'USR-DOC-101'],
  ['Lavanya Shetty', 31, 'Female', 'O-', 'Mangaluru', 'Hashimoto thyroiditis', '2026-04-18', '2026-09-24', 'Stable', 'USR-DOC-101'],
];

const medicineTemplates = [
  ['Metformin', '500 mg', 'Twice daily', 'Oral', 'Type 2 diabetes management'],
  ['Amlodipine', '5 mg', 'Once daily', 'Oral', 'Blood pressure control'],
  ['Atorvastatin', '20 mg', 'At bedtime', 'Oral', 'Lipid management'],
  ['Levothyroxine', '50 mcg', 'Once daily', 'Oral', 'Thyroid hormone replacement'],
  ['Salbutamol', '100 mcg', 'As needed', 'Inhaled', 'Asthma symptom relief'],
  ['Paracetamol', '500 mg', 'Every 8 hours', 'Oral', 'Fever and pain relief'],
];

export const DOCTOR_PANEL_PATIENTS: Patient[] = patientRows.map((row, index) => {
  const [name, age, gender, bloodType, city, condition, registrationDate, lastVisitDate, status, assignedDoctorId] = row;
  const doctor = doctors.find((item) => item.id === assignedDoctorId) || doctors[0];
  return {
    id: `P-SEED-${String(index + 1).padStart(3, '0')}`,
    name,
    mrn: `MRN-SEED-${String(index + 1).padStart(6, '0')}`,
    city,
    dob: `${2026 - age}-01-15`,
    gender,
    bloodType,
    primaryPhysician: doctor.name,
    age,
    phone: `+91 90000 ${String(10000 + index).slice(-5)}`,
    email: `demo.patient.${index + 1}@medidoc.example`,
    address: `${100 + index} Health Park Road, ${city}`,
    registrationDate,
    assignedDoctorId,
    lastVisitDate,
    status,
    activeConditions: [condition],
    knownAllergies: ['No known drug allergies'],
    recentEncounters: [{ encounterId: `ENC-SEED-${index + 1}`, date: lastVisitDate, department: doctor.department, type: 'Outpatient follow-up' }],
  };
});

const seededMedicines: DoctorMedicine[] = DOCTOR_PANEL_PATIENTS.flatMap((patient, index) => {
  const doctor = doctors.find((item) => item.id === patient.assignedDoctorId) || doctors[0];
  return [0, 1, 2].map((offset) => {
    const template = medicineTemplates[(index + offset) % medicineTemplates.length];
    const completed = offset === 2 && index % 3 === 0;
    const discontinued = offset === 1 && index % 7 === 0;
    return {
      id: `MED-SEED-${index + 1}-${offset + 1}`,
      patientId: patient.id,
      patientName: patient.name,
      name: template[0],
      dosage: template[1],
      frequency: template[2],
      route: template[3],
      startDate: patient.registrationDate || '2026-01-01',
      endDate: completed ? '2026-08-31' : discontinued ? '2026-09-01' : null,
      prescribedBy: doctor.name,
      prescribedById: doctor.id,
      notes: template[4],
      status: completed ? 'Completed' : discontinued ? 'Discontinued' : 'Active',
    };
  });
});

export const DOCTOR_PANEL_MEDICINES: DoctorMedicine[] = [
  {
    id: 'MED-EXISTING-102945-001',
    patientId: 'P-102945',
    patientName: 'Rajesh Sharma',
    name: 'Metformin',
    dosage: '500 mg',
    frequency: 'Twice daily',
    route: 'Oral',
    startDate: '2026-06-12',
    endDate: null,
    prescribedBy: 'Dr. Arvind Swaminathan, MD, DM',
    prescribedById: 'USR-DOC-101',
    notes: 'Continue with meals; monitor glucose.',
    status: 'Active',
  },
  ...seededMedicines,
];
