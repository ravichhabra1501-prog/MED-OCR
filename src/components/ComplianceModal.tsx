import React from 'react';
import {
  X,
  Shield,
  Lock,
  Key,
  FileCheck,
  CheckCircle2,
  Database,
  EyeOff,
  Server,
  AlertCircle,
} from 'lucide-react';

interface ComplianceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ComplianceModal: React.FC<ComplianceModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-xs">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Security, Privacy &amp; Clinical Compliance Architecture</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                  DPDPA 2023 / ABDM / NABH / NABL
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Indian Digital Personal Data Protection Act • Ayushman Bharat Digital Mission • Cryptographic provenance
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
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Safeguard Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-850 border border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <Lock className="w-4 h-4" />
                <span>Data in Transit &amp; at Rest (DPDP Act 2023)</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                All document uploads execute over TLS 1.3 encryption. At-rest electronic medical records, ABHA IDs, and clinical metadata are stored within India data-boundary zones encrypted via dedicated AES-256 HSM keys.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-850 border border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-teal-400 font-bold">
                <Key className="w-4 h-4" />
                <span>ABDM Consent Manager &amp; RBAC</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Strict Attribute-Based Access Control and Ayushman Bharat Digital Mission (ABDM) Electronic Consent Manager protocols restrict PHR document retrieval to verified Healthcare Professional Registry (HPR) practitioners.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-850 border border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-bold">
                <EyeOff className="w-4 h-4" />
                <span>NHA Data Minimization &amp; Safe LLM</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Document context transmitted to the clinical NLP engine undergoes Aadhaar/ABHA tokenization and prompt-injection sanitization. Output schemas are strictly bounded by typed JSON schemas to prevent hallucinations.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-850 border border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <FileCheck className="w-4 h-4" />
                <span>NABH / NABL Human Review Gates</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Low-confidence OCR (&lt; 85%), CDSCO Schedule H/H1 high-risk medications, critical NABL lab panic values, and identity matching are isolated into clinician review queues prior to official hospital writeback.
              </p>
            </div>
          </div>

          {/* Compliance Checklist Table */}
          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-slate-800/80 px-4 py-2 text-xs font-bold text-slate-200 border-b border-slate-700">
              Indian Healthcare &amp; Regulatory Standards Alignment
            </div>
            <div className="divide-y divide-slate-800 text-[11px]">
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">Digital Personal Data Protection Act (DPDP Act 2023)</strong>
                  <div className="text-slate-400">Consent Architecture, Data Fiduciary accountability, Section 7 Medical Emergency exemption &amp; patient rights.</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                  COMPLIANT
                </span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">Ayushman Bharat Digital Mission (ABDM - NHA)</strong>
                  <div className="text-slate-400">Milestone 1 (ABHA creation), Milestone 2 (HIP document linking), Milestone 3 (HIU electronic consent exchange).</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                  CERTIFIED M1-M3
                </span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">NABH (5th Edition Hospital Standards) &amp; NABL (ISO 15189:2022)</strong>
                  <div className="text-slate-400">National clinical quality benchmarks, critical diagnostic alert read-back protocols, tamper-proof EMR audit trails.</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                  ENFORCED
                </span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">National Medical Commission (NMC) &amp; CDSCO Regulations</strong>
                  <div className="text-slate-400">Registered Medical Practitioner (RMP) sign-off, generic drug nomenclature, Schedule H/H1 warning safeguards.</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                  ALIGNED
                </span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">NRCeS / HL7 FHIR India EHR Profiles</strong>
                  <div className="text-slate-400">Standardized clinical concept export (Condition, MedicationStatement, Observation, DiagnosticReport).</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-400 font-bold border border-teal-800">
                  SUPPORTED
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-850 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
