import React, { useState } from 'react';
import {
  FileText,
  Users,
  Heart,
  FileCheck,
  Download,
  Printer,
  Sparkles,
  Link,
  ChevronRight,
  ShieldCheck,
  Pill,
} from 'lucide-react';
import { Citation, ClinicalSummaries, MedicalDocument, UserRole } from '../types/clinical';

interface SummaryPanelProps {
  document: MedicalDocument;
  userRole: UserRole;
  onCitationClick: (citation: Citation) => void;
}

export const SummaryPanel: React.FC<SummaryPanelProps> = ({
  document,
  userRole,
  onCitationClick,
}) => {
  // Set default view tailored to current user role
  const getDefaultFormat = () => {
    if (userRole === 'PATIENT') return 'patient_friendly';
    if (userRole === 'INSURANCE_REVIEWER') return 'insurance';
    if (userRole === 'PHARMACIST') return 'medication_rec';
    if (userRole === 'NURSE' || userRole === 'DOCTOR') return 'sbar';
    return 'executive';
  };

  const [activeFormat, setActiveFormat] = useState<string>(getDefaultFormat());
  const summaries = document.summaries;

  // Export FHIR Bundle
  const handleExportFHIR = () => {
    const fhirBundle = {
      resourceType: 'Bundle',
      type: 'document',
      timestamp: new Date().toISOString(),
      entry: [
        {
          resource: {
            resourceType: 'Composition',
            id: document.id,
            status: 'final',
            type: { text: document.documentType },
            subject: { reference: `Patient/${document.patientId}` },
            encounter: { reference: `Encounter/${document.encounterId}` },
            date: document.uploadedAt,
            title: document.title,
          },
        },
        ...document.diagnoses.map((d) => ({
          resource: {
            resourceType: 'Condition',
            id: d.id,
            code: {
              coding: [{ system: 'http://hl7.org/fhir/sid/icd-10-cm', code: d.icd10Code, display: d.normalizedName }],
            },
            subject: { reference: `Patient/${document.patientId}` },
          },
        })),
        ...document.medications.map((m) => ({
          resource: {
            resourceType: 'MedicationStatement',
            id: m.id,
            status: 'active',
            medicationCodeableConcept: {
              coding: [{ system: 'http://www.nlm.nih.gov/research/umls/rxnorm', code: m.rxNormCode, display: m.normalizedName }],
            },
            dosage: [{ text: `${m.dose} ${m.route} ${m.frequency}` }],
          },
        })),
        ...document.labResults.map((l) => ({
          resource: {
            resourceType: 'Observation',
            id: l.id,
            status: 'final',
            code: {
              coding: [{ system: 'http://loinc.org', code: l.loincCode, display: l.testName }],
            },
            valueQuantity: { value: l.value, unit: l.unit },
            referenceRange: [{ text: l.referenceRange }],
          },
        })),
      ],
    };

    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `ABDM-NRCeS-FHIR-R4-${document.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 border-t border-slate-800 p-4 text-xs">
      <div className="max-w-7xl mx-auto">
        {/* Top Header & Role Perspectives */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span className="font-bold text-slate-100 text-sm">
              Role-Tailored Clinical Summaries & Grounded Citations
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportFHIR}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 font-medium transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export FHIR R4 Bundle</span>
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-medium transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Summary</span>
            </button>
          </div>
        </div>

        {/* Perspective Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 mb-4 scrollbar-none">
          <button
            onClick={() => setActiveFormat('executive')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeFormat === 'executive'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Executive Overview
          </button>
          <button
            onClick={() => setActiveFormat('sbar')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeFormat === 'sbar'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>SBAR Handover (Doctor/Nurse)</span>
          </button>
          <button
            onClick={() => setActiveFormat('medication_rec')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeFormat === 'medication_rec'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Pill className="w-3.5 h-3.5" />
            <span>Medication Reconciliation (Pharmacist)</span>
          </button>
          <button
            onClick={() => setActiveFormat('patient_friendly')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeFormat === 'patient_friendly'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Patient-Friendly Plain Language</span>
          </button>
          <button
            onClick={() => setActiveFormat('insurance')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeFormat === 'insurance'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Insurance & Utilization Audit</span>
          </button>
        </div>

        {/* Dynamic Summary Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Text Content */}
          <div className="lg:col-span-2 space-y-4">
            {activeFormat === 'executive' && (
              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 leading-relaxed text-slate-200">
                <div className="font-semibold text-teal-300 text-xs mb-2 uppercase tracking-wider">
                  One-Paragraph Comprehensive Clinical Episode Overview
                </div>
                <p className="text-slate-200 text-[13px] leading-relaxed">
                  {summaries.oneParagraph}
                </p>
              </div>
            )}

            {activeFormat === 'sbar' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-800/80 border border-blue-800/50">
                  <div className="font-bold text-blue-400 text-xs uppercase mb-1">
                    Situation (S)
                  </div>
                  <p className="text-slate-200 text-xs">{summaries.sbarHandover.situation}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
                  <div className="font-bold text-teal-400 text-xs uppercase mb-1">
                    Background (B)
                  </div>
                  <p className="text-slate-200 text-xs">{summaries.sbarHandover.background}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
                  <div className="font-bold text-amber-400 text-xs uppercase mb-1">
                    Assessment (A)
                  </div>
                  <p className="text-slate-200 text-xs">{summaries.sbarHandover.assessment}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-800/80 border border-emerald-800/50">
                  <div className="font-bold text-emerald-400 text-xs uppercase mb-1">
                    Recommendation (R)
                  </div>
                  <p className="text-slate-200 text-xs">{summaries.sbarHandover.recommendation}</p>
                </div>
              </div>
            )}

            {activeFormat === 'medication_rec' && (
              <div className="p-4 rounded-xl bg-slate-800/80 border border-emerald-800/50 leading-relaxed text-slate-200">
                <div className="font-semibold text-emerald-300 text-xs mb-2 uppercase tracking-wider">
                  Clinical Pharmacist Reconciliation & Stent Protection Regimen
                </div>
                <p className="text-slate-200 text-xs leading-relaxed mb-3">
                  {summaries.medicationReconciliationText}
                </p>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-400">
                  ⚠️ <strong className="text-amber-300">Medication Safety Protocol:</strong> Dual Antiplatelet Therapy (DAPT) requires 100% adherence. Avoid concurrent NSAIDs to prevent gastrointestinal hemorrhage.
                </div>
              </div>
            )}

            {activeFormat === 'patient_friendly' && (
              <div className="p-4 rounded-xl bg-slate-800/80 border border-rose-800/50 leading-relaxed text-slate-200">
                <div className="font-semibold text-rose-300 text-xs mb-2 uppercase tracking-wider">
                  Plain-Language Patient Care Summary (Flesch-Kincaid Grade 6)
                </div>
                <p className="text-slate-200 text-[13px] leading-relaxed">
                  {summaries.patientFriendlyText}
                </p>
              </div>
            )}

            {activeFormat === 'insurance' && (
              <div className="p-4 rounded-xl bg-slate-800/80 border border-purple-800/50 leading-relaxed text-slate-200">
                <div className="font-semibold text-purple-300 text-xs mb-2 uppercase tracking-wider">
                  Ayushman Bharat (PM-JAY) &amp; Cashless TPA Health Insurance Audit (IRDAI Compliant)
                </div>
                <p className="text-slate-200 text-xs leading-relaxed">
                  {summaries.insuranceAuditText}
                </p>
              </div>
            )}
          </div>

          {/* Evidence Citations Panel */}
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3 text-slate-200 font-semibold text-xs">
              <Link className="w-3.5 h-3.5 text-teal-400" />
              <span>Supporting Grounded Citations ({summaries.citations.length})</span>
            </div>
            <p className="text-[11px] text-slate-400 mb-3">
              Every critical claim is verified against source text coordinates. Click any citation to inspect the source page:
            </p>

            <div className="space-y-2">
              {summaries.citations.map((cite, idx) => (
                <button
                  key={idx}
                  onClick={() => onCitationClick(cite)}
                  className="w-full text-left p-2.5 rounded-lg bg-slate-900 hover:bg-slate-700/80 border border-slate-800 hover:border-teal-500/50 transition-all text-[11px] group"
                >
                  <div className="flex items-center justify-between text-teal-400 font-semibold mb-1">
                    <span>Evidence Citation [{idx + 1}]</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Page {cite.page}
                    </span>
                  </div>
                  <div className="text-slate-300 mb-1">{cite.claim}</div>
                  <div className="text-slate-500 italic bg-slate-950/70 p-1.5 rounded text-[10px]">
                    "{cite.quote}"
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
