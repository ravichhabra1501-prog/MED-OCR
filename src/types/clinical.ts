export type UserRole =
  | 'DOCTOR'
  | 'NURSE'
  | 'HOSPITAL_ADMIN'
  | 'LAB_TECHNICIAN'
  | 'RADIOLOGIST'
  | 'PHARMACIST'
  | 'MEDICAL_RECORD_OFFICER'
  | 'INSURANCE_REVIEWER'
  | 'PATIENT'
  | 'RESEARCHER'
  | 'SYSTEM_ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  title: string;
  department: string;
  role: UserRole;
  avatar: string;
}

export interface ChatMessage {
  id: string;
  patientId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export type DocumentType =
  | 'discharge_summary'
  | 'laboratory_report'
  | 'radiology_report'
  | 'prescription'
  | 'consultation_note'
  | 'emergency_record'
  | 'operative_report'
  | 'insurance_claim';

export type ReviewStatus = 'pending' | 'approved' | 'modified' | 'rejected';

export interface BoundingBox {
  ymin: number; // percentage 0-100
  xmin: number; // percentage 0-100
  ymax: number; // percentage 0-100
  xmax: number; // percentage 0-100
}

export interface EntitySource {
  documentId: string;
  page: number;
  boundingBox: BoundingBox;
  exactQuote: string;
}

export interface DiagnosisEntity {
  id: string;
  text: string;
  normalizedName: string;
  icd10Code: string;
  category: 'primary' | 'secondary' | 'history' | 'differential';
  clinicalStatus: 'active' | 'resolved' | 'suspected';
  confidence: number;
  source: EntitySource;
  reviewStatus: ReviewStatus;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface MedicationEntity {
  id: string;
  text: string;
  normalizedName: string;
  rxNormCode: string;
  brandName?: string;
  dose: string;
  route: string; // e.g. oral, IV, subcutaneous, topical
  frequency: string; // e.g. QD, BID, TID, PRN
  duration?: string;
  indication?: string;
  isHighRisk?: boolean;
  confidence: number;
  source: EntitySource;
  reviewStatus: ReviewStatus;
  reviewedBy?: string;
  reviewNotes?: string;
}

export type LabStatus = 'normal' | 'high' | 'low' | 'critical_high' | 'critical_low';

export interface LabResultEntity {
  id: string;
  testName: string;
  normalizedName: string;
  loincCode: string;
  value: number | string;
  unit: string;
  referenceRange: string;
  status: LabStatus;
  specimen: string;
  collectedAt: string;
  confidence: number;
  source: EntitySource;
  reviewStatus: ReviewStatus;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface AllergyEntity {
  id: string;
  substance: string;
  reaction: string;
  severity: 'mild' | 'moderate' | 'severe' | 'life_threatening';
  isCritical: boolean;
  negation: boolean; // true if patient "denies" or "has no allergy"
  confidence: number;
  source: EntitySource;
  reviewStatus: ReviewStatus;
  reviewedBy?: string;
}

export interface VitalSignEntity {
  id: string;
  name: string;
  value: string;
  unit: string;
  status: 'normal' | 'abnormal' | 'critical';
  recordedAt: string;
  source: EntitySource;
}

export interface ProcedureEntity {
  id: string;
  name: string;
  cptCode?: string;
  snomedCode?: string;
  date?: string;
  anatomicalLocation?: string;
  confidence: number;
  source: EntitySource;
}

export interface NegationEntity {
  id: string;
  originalText: string;
  concept: string;
  clinicalInterpretation: string;
  source: EntitySource;
}

export interface Citation {
  claim: string;
  documentId: string;
  page: number;
  boundingBox: BoundingBox;
  quote: string;
}

export interface ClinicalSummaries {
  oneParagraph: string;
  sbarHandover: {
    situation: string;
    background: string;
    assessment: string;
    recommendation: string;
  };
  dischargeSummaryText: string;
  medicationReconciliationText: string;
  patientFriendlyText: string;
  insuranceAuditText: string;
  citations: Citation[];
}

export interface ReviewTask {
  id: string;
  documentId: string;
  entityType: 'medication' | 'lab_result' | 'allergy' | 'diagnosis';
  entityId: string;
  title: string;
  reason: string; // e.g. "Low OCR confidence (74%)", "Critical abnormal potassium", "High risk narcotic dosage"
  urgency: 'high' | 'medium' | 'low';
  currentValue: string;
  proposedCorrection?: string;
  status: ReviewStatus;
  assignedRole: UserRole;
  createdAt: string;
}

export interface DocumentPage {
  pageNumber: number;
  rawText: string;
  ocrConfidence: number;
  pageHeader?: string;
}

export interface MedicalDocument {
  id: string;
  patientId: string;
  encounterId: string;
  title: string;
  documentType: DocumentType;
  department: string;
  uploadedBy: string;
  uploadedAt: string;
  sha256: string;
  fileSize: string;
  storageUri: string;
  ocrConfidence: number;
  classificationConfidence: number;
  processingStatus: 'ready' | 'review_required' | 'approved' | 'processing';
  modelVersions: {
    ocr: string;
    ner: string;
    summarizer: string;
  };
  pages: DocumentPage[];
  diagnoses: DiagnosisEntity[];
  medications: MedicationEntity[];
  labResults: LabResultEntity[];
  allergies: AllergyEntity[];
  vitalSigns: VitalSignEntity[];
  procedures: ProcedureEntity[];
  negations: NegationEntity[];
  summaries: ClinicalSummaries;
  reviewTasks: ReviewTask[];
}

export interface Patient {
  id: string;
  name: string;
  mrn: string;
  abhaId?: string; // 14-digit Ayushman Bharat Health Account (e.g. 91-4821-3901-8842)
  abhaAddress?: string; // e.g. rajesh.sharma@abdm
  city?: string;
  hospitalName?: string;
  insuranceScheme?: string; // e.g. PM-JAY Ayushman Bharat / CGHS / Cashless TPA
  phone?: string; // e.g. +91 98101 23456
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodType: string;
  primaryPhysician: string;
  age?: number;
  email?: string;
  address?: string;
  registrationDate?: string;
  assignedDoctorId?: string;
  lastVisitDate?: string;
  status?: 'Stable' | 'Under Observation' | 'Critical';
  activeConditions: string[];
  knownAllergies: string[];
  recentEncounters: {
    encounterId: string;
    date: string;
    department: string;
    type: string;
    hospital?: string;
  }[];
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  mrn: string;
  time: string;
  date: string;
  department: string;
  doctorName: string;
  doctorRole: string;
  status: 'attended' | 'in_progress' | 'waiting' | 'scheduled' | 'no_show';
  type: 'Inpatient Round' | 'Post-DES Follow-up' | 'Critical Lab Review' | 'Pre-Op Evaluation' | 'Consultation';
  chiefComplaint: string;
  roomNumber: string;
}

export interface LabClarification {
  id: string;
  documentId: string;
  patientId: string;
  patientName: string;
  mrn: string;
  testName: string;
  loinc: string;
  value: number | string;
  unit: string;
  referenceRange: string;
  urgency: 'critical' | 'high' | 'routine';
  reason: string;
  technologistNote: string;
  doctorClarificationStatus: 'pending' | 'clarified' | 'repeat_ordered';
  doctorAction?: string;
  doctorNote?: string;
  clarifiedAt?: string;
}

export interface DiagnosisWithImage {
  id: string;
  title: string;
  icd10: string;
  plainLanguage: string;
  imageUrl: string;
  imageCaption: string;
  status: 'active' | 'recovering' | 'monitored' | 'resolved';
  severity: 'mild' | 'moderate' | 'high' | 'critical';
  keyRecommendations: string[];
  symptomsToWatch: string[];
}

export interface DoseChangeHistory {
  date: string;
  dose: string;
  changeType: 'Initiated' | 'Titrated' | 'Adjusted' | 'Verified' | 'Discontinued';
  note: string;
}

export interface PatientMedicine {
  id: string;
  name: string;
  genericName: string;
  dose: string;
  frequency: string;
  schedule: string;
  route: string;
  indication: string;
  instructions: string;
  refillStatus: 'Active' | 'Refill Due' | 'Expired';
  refillsLeft: number;
  startDate?: string;
  endDate?: string;
  dosageStatus?: 'Active - Current Dose' | 'Titrated / Increased' | 'Tapered / Reduced' | 'As Needed (PRN)' | 'Completed Course' | 'Discontinued';
  status?: 'active' | 'adjusted' | 'completed' | 'prn' | 'discontinued';
  prescribedBy?: string;
  duration?: string;
  doseHistory?: DoseChangeHistory[];
}

export interface DoctorMedicine {
  id: string;
  patientId: string;
  patientName: string;
  name: string;
  dosage: string;
  frequency: string;
  route: string;
  startDate: string;
  endDate: string | null;
  prescribedBy: string;
  prescribedById: string;
  notes: string;
  status: 'Active' | 'Completed' | 'Discontinued';
}

export interface DepartmentInfo {
  name: string;
  code: string;
  headOfDepartment: string;
  totalBeds: number;
  occupiedBeds: number;
  attendingPhysicians: number;
  nursesOnDuty: number;
  pharmacistsOnDuty: number;
  pendingAdmissions: number;
  criticalAlertsCount: number;
}


export interface AuditEvent {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action:
    | 'DOCUMENT_UPLOAD'
    | 'DOCUMENT_VIEW'
    | 'DOCUMENT_CLASSIFY'
    | 'ENTITY_EXTRACTION'
    | 'HUMAN_REVIEW_APPROVE'
    | 'HUMAN_REVIEW_MODIFY'
    | 'HUMAN_REVIEW_REJECT'
    | 'BREAK_GLASS_ACCESS'
    | 'SEMANTIC_SEARCH'
    | 'FHIR_EXPORT'
    | 'LOGIN'
    | 'SIGN_OUT';
  documentId?: string;
  patientId?: string;
  details: string;
  clientIp: string;
  modelVersion?: string;
  isBreakGlass?: boolean;
}

export interface SearchResultEvidence {
  documentId: string;
  documentTitle: string;
  page: number;
  quote: string;
  boundingBox: BoundingBox;
}

export interface SemanticSearchResult {
  query: string;
  answer: string;
  confidence: number;
  evidence: SearchResultEvidence[];
  uncertainties: string[];
  requiresClinicianReview: boolean;
  retrievedEntities: {
    type: string;
    name: string;
    code: string;
  }[];
}
