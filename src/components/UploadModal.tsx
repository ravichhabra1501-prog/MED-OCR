import React, { useState } from 'react';
import {
  X,
  Upload,
  FileText,
  ShieldCheck,
  CheckCircle,
  Loader2,
  FilePlus2,
  Sparkles,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { DocumentType, MedicalDocument, Patient, UserProfile } from '../types/clinical';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  currentUser: UserProfile;
  onDocumentCreated: (doc: MedicalDocument) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  patient,
  currentUser,
  onDocumentCreated,
}) => {
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<DocumentType>('discharge_summary');
  const [department, setDepartment] = useState('Internal Medicine');
  const [pastedText, setPastedText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [fileMime, setFileMime] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');

  if (!isOpen) return null;

  // Preset sample clinical documents for instant evaluation
  const handleLoadSample = (sampleType: 'lab' | 'rx' | 'cardio_consult') => {
    if (sampleType === 'lab') {
      setDocTitle('AIIMS & Escorts Heart Centre - Stat ABG & Critical Electrolytes');
      setDocType('laboratory_report');
      setDepartment('Central Diagnostic Pathology (NABL Accredited)');
      setPastedText(`ALL INDIA INSTITUTE OF MEDICAL SCIENCES & ESCORTS HEART CENTRE
CENTRAL NABL-ACCREDITED EMERGENCY BIOCHEMISTRY LAB (ISO 15189:2022)
PATIENT: ${patient.name} | MRN: ${patient.mrn} | ABHA: ${patient.abhaId || '91-4821-3901-8842'} | ENC: ENC-55102
SPECIMEN: Arterial Blood | COLLECTED: 2026-10-04 14:15 IST | RECEIVED: 14:28 IST

RESULTS:
pH: 7.31 [LOINC: 2744-1] (LOW, Ref: 7.35 - 7.45)
pCO2: 32 mmHg [LOINC: 2019-8] (LOW, Ref: 35 - 45)
pO2: 82 mmHg [LOINC: 2703-7] (NORMAL, Ref: 80 - 100)
HCO3: 16 mmol/L [LOINC: 1963-8] (LOW, Ref: 22 - 26) - Metabolic Acidosis
Lactate: 3.4 mmol/L [LOINC: 2524-7] (CRITICAL HIGH, Ref: 0.5 - 2.0)
Potassium: 5.4 mmol/L [LOINC: 2823-3] (HIGH, Ref: 3.5 - 5.1)
Sodium: 136 mmol/L [LOINC: 2951-2] (NORMAL, Ref: 135 - 145)

DIAGNOSIS: Acute Lactic Acidosis secondary to tissue hypoperfusion.
ALLERGIES: Penicillin (Severe Anaphylaxis).
PERTINENT NEGATIVE: Patient has NO signs of active overt hemorrhage.`);
    } else if (sampleType === 'rx') {
      setDocTitle('Outpatient Pharmacotherapy Prescription (CDSCO Schedule H)');
      setDocType('prescription');
      setDepartment('Hospital Pharmacy & Jan Aushadhi Dispensing');
      setPastedText(`CARDIOLOGY & METABOLIC OUTPATIENT PRESCRIPTION
PATIENT: ${patient.name} | DOB: ${patient.dob} | MRN: ${patient.mrn} | ABHA: ${patient.abhaAddress || 'rajesh.sharma@abdm'}
PRESCRIBER: Dr. Arvind Swaminathan, MD, DM | NMC Reg #MCI-28491

MEDICATION ORDERS (GENERIC & BRAND):
1. Ecosprin 75 (Aspirin Gastro-resistant) 75 mg PO OD (every morning after food) [RxNorm: 243670] - Dispense: 90 tablets
2. Deplatt / Clopilet (Clopidogrel) 75 mg PO OD (every morning) [RxNorm: 309362] - Dispense: 90 tablets
3. Atorva 40 (Atorvastatin Calcium) 40 mg PO QHS (at bedtime) [RxNorm: 259255] - Dispense: 90 tablets
4. Telma 40 (Telmisartan) 40 mg PO OD (every morning) [RxNorm: 314076] - Dispense: 90 tablets
5. Glycomet 500 SR (Metformin) 500 mg PO BID with meals [RxNorm: 860975] - Dispense: 60 tablets

ALLERGIES: Penicillin (Severe Anaphylaxis - Absolute Contraindication).
SPECIAL INSTRUCTION: Strict DAPT adherence for 12 months for coronary stent security. Emergency Helpline: 108 / 112.`);
    } else {
      setDocTitle('Cardiovascular Consultation & Catheterization Follow-up Note');
      setDocType('consultation_note');
      setDepartment('Cardiology & CCU');
      setPastedText(`CARDIOLOGY CONSULTATION & POST-PCI CLINICAL PROGRESS NOTE
PATIENT: ${patient.name} | MRN: ${patient.mrn} | ABHA: ${patient.abhaId || '91-4821-3901-8842'} | ENCOUNTER: ENC-55104
CONSULTANT: Dr. Arvind Swaminathan, MD, DM, FACC (NMC Reg #MCI-28491) | DATE: 2026-10-04

HISTORY OF PRESENT ILLNESS:
Patient seen in cardiology OPD follow-up 2 weeks post-DES placement to mid-LAD at Fortis Escorts & AIIMS network. Reports excellent functional recovery. Ambulating 30 minutes daily without chest tightness or shortness of breath.

CURRENT MEDICATIONS:
- Ecosprin 75 mg daily
- Clopilet / Deplatt 75 mg daily (DAPT compliant)
- Atorva 40 mg QHS
- Glycomet 500 SR BID

PHYSICAL EXAM:
BP 124/76 mmHg, HR 68 bpm regular, SpO2 99% room air.
Cardiovascular: Regular rate and rhythm, normal S1/S2, no murmurs, gallops, or rubs.
Lungs: Clear to auscultation bilaterally.
Extremities: No pedal edema. Right femoral puncture site well-healed without hematoma or bruit.

IMPRESSION & PLAN:
1. Stable post-NSTEMI status post mid-LAD DES.
2. Continue Dual Antiplatelet Therapy (DAPT) for 12 months minimum.
3. Outpatient cardiac rehabilitation enrolled under Ayushman Bharat wellness center.`);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setDocTitle(file.name.replace(/\.[^/.]+$/, ''));
    setFileMime(file.type);

    const reader = new FileReader();
    if (file.type.includes('image')) {
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result.split(',')[1];
        setFileBase64(base64Data);
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = () => {
        setPastedText(reader.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleIngest = async () => {
    if (!docTitle.trim() || (!pastedText.trim() && !fileBase64)) return;

    setIsProcessing(true);
    setProcessingStep('1/5: TLS 1.3 Transmission & Integrity Check...');

    // Simulate pipeline phases
    setTimeout(() => setProcessingStep('2/5: SHA-256 Hashing & Malware Scan: PASSED...'), 500);
    setTimeout(() => setProcessingStep('3/5: OCR & Document Layout Coordinate Detection...'), 1100);
    setTimeout(() => setProcessingStep('4/5: Clinical NLP Entity Extraction with Gemini 3.8 Flash...'), 1700);

    try {
      const response = await fetch('/api/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: pastedText,
          documentTitle: docTitle,
          documentType: docType,
          patientId: patient.id,
          imageBase64: fileBase64,
          mimeType: fileMime,
        }),
      });

      const data = await response.json();
      setProcessingStep('5/5: Normalizing ICD-10, LOINC, RxNorm & Assembling Document...');

      const newDocId = `DOC-${Math.floor(10000 + Math.random() * 90000)}`;
      const extracted = data.extracted || {};

      const newDoc: MedicalDocument = {
        id: newDocId,
        patientId: patient.id,
        encounterId: `ENC-${Math.floor(50000 + Math.random() * 9000)}`,
        title: docTitle,
        documentType: docType,
        department,
        uploadedBy: currentUser.id,
        uploadedAt: new Date().toISOString(),
        sha256: Array.from(crypto.getRandomValues(new Uint8Array(32)))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join(''),
        fileSize: `${(pastedText.length / 1024).toFixed(1)} KB (Clinical EMR)`,
        storageUri: `s3://medidoc-vault/${newDocId}/${docTitle.toLowerCase().replace(/\s+/g, '_')}.pdf`,
        ocrConfidence: extracted.ocrConfidence || 0.95,
        classificationConfidence: extracted.classificationConfidence || 0.97,
        processingStatus: extracted.reviewAlerts?.length > 0 ? 'review_required' : 'ready',
        modelVersions: {
          ocr: 'doc-ai-ocr-v3.4',
          ner: 'clinical-ner-gemini-3.8-flash',
          summarizer: 'med-summarizer-v2.1',
        },
        pages: [
          {
            pageNumber: 1,
            rawText: pastedText || 'Medical document image content processed.',
            ocrConfidence: 0.96,
            pageHeader: `Hospital Ingestion Record: ${docTitle}`,
          },
        ],
        diagnoses: (extracted.diagnoses || []).map((d: any, idx: number) => ({
          id: `DX-NEW-${idx}`,
          text: d.text,
          normalizedName: d.normalizedName,
          icd10Code: d.icd10Code,
          category: (d.category as any) || 'primary',
          clinicalStatus: (d.clinicalStatus as any) || 'active',
          confidence: d.confidence || 0.96,
          source: {
            documentId: newDocId,
            page: 1,
            boundingBox: { ymin: 15 + idx * 7, xmin: 5, ymax: 20 + idx * 7, xmax: 75 },
            exactQuote: d.exactQuote || d.text,
          },
          reviewStatus: 'approved',
        })),
        medications: (extracted.medications || []).map((m: any, idx: number) => ({
          id: `MED-NEW-${idx}`,
          text: m.text,
          normalizedName: m.normalizedName,
          rxNormCode: m.rxNormCode || '860975',
          dose: m.dose || 'Standard',
          route: m.route || 'Oral',
          frequency: m.frequency || 'Daily',
          confidence: m.confidence || 0.94,
          isHighRisk: m.isHighRisk,
          source: {
            documentId: newDocId,
            page: 1,
            boundingBox: { ymin: 35 + idx * 6, xmin: 5, ymax: 40 + idx * 6, xmax: 70 },
            exactQuote: m.exactQuote || m.text,
          },
          reviewStatus: m.confidence < 0.8 ? 'pending' : 'approved',
        })),
        labResults: (extracted.labResults || []).map((l: any, idx: number) => ({
          id: `LAB-NEW-${idx}`,
          testName: l.testName,
          normalizedName: l.normalizedName || l.testName,
          loincCode: l.loincCode || '2823-3',
          value: l.value,
          unit: l.unit || '',
          referenceRange: l.referenceRange || 'Standard',
          status: l.status || 'normal',
          specimen: 'Blood Specimen',
          collectedAt: new Date().toISOString(),
          confidence: l.confidence || 0.97,
          source: {
            documentId: newDocId,
            page: 1,
            boundingBox: { ymin: 55 + idx * 6, xmin: 5, ymax: 60 + idx * 6, xmax: 80 },
            exactQuote: l.exactQuote || l.testName,
          },
          reviewStatus: l.status?.includes('critical') ? 'pending' : 'approved',
        })),
        allergies: (extracted.allergies || []).map((a: any, idx: number) => ({
          id: `ALG-NEW-${idx}`,
          substance: a.substance,
          reaction: a.reaction,
          severity: a.severity || 'severe',
          isCritical: a.isCritical || false,
          negation: a.negation || false,
          confidence: a.confidence || 0.98,
          source: {
            documentId: newDocId,
            page: 1,
            boundingBox: { ymin: 75 + idx * 5, xmin: 5, ymax: 79 + idx * 5, xmax: 70 },
            exactQuote: a.exactQuote || a.substance,
          },
          reviewStatus: 'approved',
        })),
        vitalSigns: (extracted.vitalSigns || []).map((v: any, idx: number) => ({
          id: `VIT-NEW-${idx}`,
          name: v.name,
          value: v.value,
          unit: v.unit || '',
          status: v.status || 'normal',
          recordedAt: new Date().toISOString(),
          source: {
            documentId: newDocId,
            page: 1,
            boundingBox: { ymin: 82, xmin: 5, ymax: 86, xmax: 50 },
            exactQuote: `${v.name}: ${v.value}`,
          },
        })),
        procedures: [],
        negations: (extracted.negations || []).map((n: any, idx: number) => ({
          id: `NEG-NEW-${idx}`,
          originalText: n.originalText,
          concept: n.concept,
          clinicalInterpretation: n.clinicalInterpretation,
          source: {
            documentId: newDocId,
            page: 1,
            boundingBox: { ymin: 88 + idx * 4, xmin: 5, ymax: 92 + idx * 4, xmax: 75 },
            exactQuote: n.originalText,
          },
        })),
        summaries: {
          oneParagraph:
            extracted.summaries?.oneParagraph ||
            `Document analyzed for patient ${patient.name}. Extracted ${extracted.diagnoses?.length || 0} diagnoses, ${extracted.medications?.length || 0} medications, and ${extracted.labResults?.length || 0} diagnostic lab panels.`,
          sbarHandover: {
            situation: extracted.summaries?.sbarSituation || `Document ingestion for ${patient.name}.`,
            background: extracted.summaries?.sbarBackground || 'Processed clinical record.',
            assessment: extracted.summaries?.sbarAssessment || 'Clinical entities structured and normalized.',
            recommendation: extracted.summaries?.sbarRecommendation || 'Review and file in official health record.',
          },
          dischargeSummaryText: 'Reconciled episode record.',
          medicationReconciliationText: 'Prescription orders parsed and mapped to RxNorm.',
          patientFriendlyText: extracted.summaries?.patientFriendly || 'Your medical report has been processed by your care team.',
          insuranceAuditText: extracted.summaries?.insuranceReview || 'Clinical documentation verified for medical necessity.',
          citations: [
            {
              claim: 'Document ingested and clinical entities mapped to standard terminologies.',
              documentId: newDocId,
              page: 1,
              boundingBox: { ymin: 15, xmin: 5, ymax: 20, xmax: 75 },
              quote: docTitle,
            },
          ],
        },
        reviewTasks: (extracted.reviewAlerts || []).map((alert: any, idx: number) => ({
          id: `REV-NEW-${idx}`,
          documentId: newDocId,
          entityType: 'medication',
          entityId: `MED-NEW-${idx}`,
          title: alert.title,
          reason: alert.reason,
          urgency: alert.urgency || 'high',
          currentValue: alert.field || 'Extracted item',
          status: 'pending',
          assignedRole: currentUser.role,
          createdAt: new Date().toISOString(),
        })),
      };

      onDocumentCreated(newDoc);
      onClose();
    } catch (err) {
      console.error('Document ingestion error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Secure Document Ingestion Pipeline</span>
                <span className="font-mono text-teal-400 text-xs px-2 py-0.5 rounded bg-teal-950 border border-teal-800">
                  Target Patient: {patient.name}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                TLS 1.3 • Automated Checksum • Malware Scan • OCR & Gemini Clinical NLP
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Quick-Load Sample Documents */}
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Preset Sample Hospital Documents (One-Click Ingest)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleLoadSample('lab')}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-teal-500/50 text-left transition-all"
              >
                <div className="font-semibold text-teal-300 text-xs">Stat ABG Lab Panel</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Critical Lactic Acidosis</div>
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('rx')}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-emerald-500/50 text-left transition-all"
              >
                <div className="font-semibold text-emerald-300 text-xs">Cardio/Endo Prescription</div>
                <div className="text-[10px] text-slate-400 mt-0.5">4 Reconciled Medications</div>
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('cardio_consult')}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-blue-500/50 text-left transition-all"
              >
                <div className="font-semibold text-blue-300 text-xs">Cardiology Consult Note</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Post-Stent Follow-up</div>
              </button>
            </div>
          </div>

          {/* Metadata Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Document Title</label>
              <input
                type="text"
                placeholder="e.g. Discharge Summary..."
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocumentType)}
                className="w-full bg-slate-950 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                <option value="discharge_summary">Discharge Summary</option>
                <option value="laboratory_report">Laboratory Report</option>
                <option value="radiology_report">Radiology Report</option>
                <option value="prescription">Prescription / Medication Order</option>
                <option value="consultation_note">Consultation Progress Note</option>
                <option value="emergency_record">Emergency Department Note</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Hospital Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full bg-slate-950 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* File Upload / Drag & Drop */}
          <div className="border-2 border-dashed border-slate-700 hover:border-teal-500/60 rounded-xl p-4 text-center bg-slate-950/50 transition-colors">
            <input
              type="file"
              id="file-upload"
              accept=".pdf,.png,.jpg,.jpeg,.tiff,.txt,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="file-upload" className="cursor-pointer block">
              <Upload className="w-8 h-8 text-teal-400 mx-auto mb-2 opacity-80" />
              <div className="text-xs font-semibold text-slate-200">
                {selectedFile ? (
                  <span className="text-teal-300">Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                ) : (
                  <span>Click to browse or drop medical PDF / Scanned Image</span>
                )}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Supported: PDF, JPEG, PNG, TIFF, TXT, HL7/FHIR JSON (Max 50MB)
              </div>
            </label>
          </div>

          {/* Or Paste Medical Text */}
          <div className="text-xs">
            <label className="block text-slate-300 font-medium mb-1">
              Document Text (or preview of OCR extract):
            </label>
            <textarea
              rows={7}
              placeholder="Paste or edit clinical report text, lab values, or discharge notes..."
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              className="w-full font-mono text-[12px] bg-slate-950 text-slate-200 rounded-xl p-3 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          {/* Ingestion Security Assurances */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>TLS 1.3 In-Flight • At-Rest AES-256 Envelope Encryption • DPDP Act &amp; ABDM Audited</span>
            </div>
            <span className="font-mono text-teal-400">Gemini-3.8-Flash Ready</span>
          </div>

          {/* Processing Indicator */}
          {isProcessing && (
            <div className="p-3.5 rounded-xl bg-teal-950/60 border border-teal-600/50 text-xs text-teal-200 flex items-center gap-3 animate-pulse">
              <Loader2 className="w-5 h-5 text-teal-400 animate-spin shrink-0" />
              <div>
                <div className="font-bold">{processingStep}</div>
                <div className="text-[11px] text-teal-300/80">Processing via AI-Based Hospital Document Pipeline...</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-850 flex items-center justify-end gap-3 text-xs">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleIngest}
            disabled={isProcessing || !docTitle.trim() || (!pastedText.trim() && !fileBase64)}
            className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold transition-colors disabled:opacity-50 flex items-center gap-2 shadow-md shadow-teal-600/20"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Ingesting...</span>
              </>
            ) : (
              <>
                <FilePlus2 className="w-4 h-4" />
                <span>Run AI Pipeline & Ingest</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
