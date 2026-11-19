import { EntitySource, MedicalDocument, Patient } from '../types/clinical';
import { DOCTOR_PANEL_PATIENTS } from './doctorPanelSeed';

const reportPatients = DOCTOR_PANEL_PATIENTS.slice(30);
const medicationTemplates = [
  ['Amlodipine', '5 mg', 'Once daily', 'Oral'],
  ['Metformin', '500 mg', 'Twice daily', 'Oral'],
  ['Atorvastatin', '20 mg', 'At bedtime', 'Oral'],
  ['Levothyroxine', '50 mcg', 'Once daily', 'Oral'],
  ['Bisoprolol', '2.5 mg', 'Once daily', 'Oral'],
  ['Pantoprazole', '40 mg', 'Before breakfast', 'Oral'],
];

const createSource = (documentId: string, exactQuote: string, page = 1, y = 20): EntitySource => ({
  documentId,
  page,
  boundingBox: { ymin: y, xmin: 4, ymax: y + 5, xmax: 92 },
  exactQuote,
});

const createReport = (patient: Patient, index: number): MedicalDocument => {
  const documentId = `DOC-SEED-${String(index + 1).padStart(3, '0')}`;
  const encounterId = `ENC-SEED-${index + 31}`;
  const medication = medicationTemplates[index % medicationTemplates.length];
  const labValue = patient.status === 'Critical' ? 6.4 + (index % 3) * 0.2 : patient.status === 'Under Observation' ? 5.7 : 4.8;
  const labStatus: MedicalDocument['labResults'][number]['status'] = patient.status === 'Critical' ? 'critical_high' : patient.status === 'Under Observation' ? 'high' : 'normal';
  const condition = patient.activeConditions[0];
  const diagnosisQuote = `${condition}; clinical assessment for ${patient.name}`;
  const labQuote = `Serum potassium ${labValue.toFixed(1)} mmol/L; reference 3.5 - 5.1 mmol/L`;
  const medicationQuote = `${medication[0]} ${medication[1]} ${medication[2]} ${medication[3]}`;
  const doctorId = patient.assignedDoctorId || 'USR-DOC-101';
  const reportDate = patient.lastVisitDate || '2026-10-05';

  return {
    id: documentId,
    patientId: patient.id,
    encounterId,
    title: `Clinical Follow-up Report: ${patient.name}`,
    documentType: 'consultation_note',
    department: 'Department of Cardiology & CCU',
    uploadedBy: doctorId,
    uploadedAt: `${reportDate}T10:30:00Z`,
    sha256: `seed-report-${documentId.toLowerCase()}-${patient.id.toLowerCase()}`,
    fileSize: '184 KB (PDF)',
    storageUri: `s3://medidoc-vault/${documentId}/clinical-follow-up.pdf`,
    ocrConfidence: 0.98,
    classificationConfidence: 0.99,
    processingStatus: patient.status === 'Critical' ? 'review_required' : 'approved',
    modelVersions: {
      ocr: 'doc-ai-ocr-v3.4',
      ner: 'clinical-ner-gemini-3.8-flash',
      summarizer: 'med-summarizer-v2.1',
    },
    pages: [{
      pageNumber: 1,
      rawText: `MEDIDOC INTEGRATED CARE CENTRE\nCLINICAL FOLLOW-UP REPORT\nPatient: ${patient.name} | MRN: ${patient.mrn} | ABHA: ${patient.abhaId || 'N/A'}\nDOB: ${patient.dob} | Blood group: ${patient.bloodType} | Visit date: ${reportDate}\nAttending physician: ${patient.primaryPhysician}\n\nASSESSMENT: ${condition}.\nPLAN: Continue monitoring, review medication adherence, and return for follow-up as clinically indicated.\nMEDICATION: ${medicationQuote}.\nLABORATORY: ${labQuote}.\nALLERGIES: ${patient.knownAllergies.join(', ')}.`,
      ocrConfidence: 0.98,
      pageHeader: `Medical Document Clinical Report - ${patient.name}`,
    }],
    diagnoses: [{
      id: `DX-SEED-${index + 1}`,
      text: condition,
      normalizedName: condition,
      icd10Code: `R69.${String(index + 1).padStart(2, '0')}`,
      category: 'primary',
      clinicalStatus: patient.status === 'Stable' ? 'active' : 'active',
      confidence: 0.96,
      source: createSource(documentId, diagnosisQuote, 1, 30),
      reviewStatus: patient.status === 'Critical' ? 'pending' : 'approved',
    }],
    medications: [{
      id: `MED-REPORT-${index + 1}`,
      text: medicationQuote,
      normalizedName: medication[0],
      rxNormCode: `RX-SEED-${String(index + 1).padStart(5, '0')}`,
      dose: medication[1],
      route: medication[3].toLowerCase(),
      frequency: medication[2],
      indication: condition,
      confidence: 0.98,
      source: createSource(documentId, medicationQuote, 1, 45),
      reviewStatus: 'approved',
    }],
    labResults: [{
      id: `LAB-SEED-${index + 1}`,
      testName: 'Potassium, Serum',
      normalizedName: 'Potassium [Moles/volume] in Serum or Plasma',
      loincCode: '2823-3',
      value: labValue,
      unit: 'mmol/L',
      referenceRange: '3.5 - 5.1 mmol/L',
      status: labStatus,
      specimen: 'Serum',
      collectedAt: `${reportDate}T08:15:00Z`,
      confidence: 0.99,
      source: createSource(documentId, labQuote, 1, 58),
      reviewStatus: patient.status === 'Critical' ? 'pending' : 'approved',
    }],
    allergies: patient.knownAllergies[0] === 'No known drug allergies' ? [] : [{
      id: `ALG-SEED-${index + 1}`,
      substance: patient.knownAllergies[0],
      reaction: 'Documented outpatient reaction',
      severity: 'moderate',
      isCritical: false,
      negation: false,
      confidence: 0.97,
      source: createSource(documentId, `Allergy: ${patient.knownAllergies[0]}`, 1, 70),
      reviewStatus: 'approved',
    }],
    vitalSigns: [
      {
        id: `VIT-SEED-${index + 1}-1`,
        name: 'Blood pressure',
        value: patient.status === 'Critical' ? '168/96' : patient.status === 'Under Observation' ? '146/88' : '128/78',
        unit: 'mmHg',
        status: patient.status === 'Stable' ? 'normal' : 'abnormal',
        recordedAt: `${reportDate}T09:00:00Z`,
        source: createSource(documentId, 'Vital signs recorded during consultation', 1, 78),
      },
    ],
    procedures: [],
    negations: [],
    summaries: {
      oneParagraph: `${patient.name} attended a clinical follow-up for ${condition}. The patient is currently ${patient.status?.toLowerCase() || 'stable'}, with medication reconciliation completed and a serum potassium of ${labValue.toFixed(1)} mmol/L. Continue the documented plan and arrange follow-up with ${patient.primaryPhysician}.`,
      sbarHandover: {
        situation: `${patient.name} reviewed for ${condition}.`,
        background: `Registered patient with ${patient.knownAllergies.join(', ').toLowerCase()} and last visit on ${reportDate}.`,
        assessment: `${patient.status} clinical status. Serum potassium is ${labValue.toFixed(1)} mmol/L and requires routine follow-up${patient.status === 'Critical' ? ' and immediate physician review' : ''}.`,
        recommendation: `Continue ${medication[0]} ${medication[1]} ${medication[2].toLowerCase()}, reinforce adherence, and repeat labs according to the care plan.`,
      },
      dischargeSummaryText: 'Outpatient clinical follow-up; no discharge episode recorded.',
      medicationReconciliationText: `Medication reconciled: ${medicationQuote}.`,
      patientFriendlyText: `Your visit reviewed ${condition.toLowerCase()}. Your current status is ${patient.status?.toLowerCase() || 'stable'}. Continue your prescribed medicine and attend the next follow-up appointment.`,
      insuranceAuditText: `Follow-up consultation and laboratory monitoring documented for ${condition}.`,
      citations: [
        {
          claim: `Primary assessment: ${condition}.`,
          documentId,
          page: 1,
          boundingBox: { ymin: 30, xmin: 4, ymax: 35, xmax: 92 },
          quote: diagnosisQuote,
        },
        {
          claim: `Serum potassium measured at ${labValue.toFixed(1)} mmol/L.`,
          documentId,
          page: 1,
          boundingBox: { ymin: 58, xmin: 4, ymax: 63, xmax: 92 },
          quote: labQuote,
        },
      ],
    },
    reviewTasks: patient.status === 'Critical' ? [{
      id: `REV-SEED-${index + 1}`,
      documentId,
      entityType: 'lab_result',
      entityId: `LAB-SEED-${index + 1}`,
      title: `Review elevated potassium for ${patient.name}`,
      reason: 'Critical seeded value requires physician acknowledgment.',
      urgency: 'high',
      currentValue: `${labValue.toFixed(1)} mmol/L`,
      status: 'pending',
      assignedRole: 'DOCTOR',
      createdAt: `${reportDate}T10:35:00Z`,
    }] : [],
  };
};

export const DOCTOR_PANEL_REPORTS: MedicalDocument[] = reportPatients.map(createReport);
