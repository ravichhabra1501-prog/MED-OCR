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
                <span>Security, Privacy & Clinical Compliance Architecture</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                  HIPAA / GDPR / ISO 27799
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                End-to-end data minimization • Cryptographic provenance • Zero-hallucination policy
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
                <span>Data in Transit & at Rest</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                All document uploads execute over mandatory TLS 1.3 encryption. At-rest documents and extracted metadata are encrypted via dedicated AES-256 keys managed in a Hardware Security Module (HSM).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-850 border border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-teal-400 font-bold">
                <Key className="w-4 h-4" />
                <span>Fine-Grained RBAC & ABAC</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Strict Attribute-Based Access Control limits document retrieval to authorized healthcare roles (11 institutional roles), active attending care team assignments, and explicit patient consent records.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-850 border border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-bold">
                <EyeOff className="w-4 h-4" />
                <span>Data Minimization & Safe LLM</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Document context transmitted to the Gemini clinical engine undergoes prompt-injection sanitization. Output schemas are strictly bounded by typed JSON schemas to prevent prompt leaks or hallucinations.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-850 border border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <FileCheck className="w-4 h-4" />
                <span>Mandatory Human Review Gates</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Low-confidence OCR (&lt; 85%), high-risk narcotics/anticoagulants, critical lab alerts, and identity matching are isolated into the Human-in-the-Loop review queue prior to official clinical writeback.
              </p>
            </div>
          </div>

          {/* Compliance Checklist Table */}
          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-slate-800/80 px-4 py-2 text-xs font-bold text-slate-200 border-b border-slate-700">
              Regulatory Standards Alignment
            </div>
            <div className="divide-y divide-slate-800 text-[11px]">
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">HIPAA Security Rule (45 CFR Part 160 & 164)</strong>
                  <div className="text-slate-400">§ 164.312 Technical Safeguards: Access Control, Audit Controls, Integrity, Transmission Security.</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                  COMPLIANT
                </span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">GDPR Article 9 (Special Category Health Data)</strong>
                  <div className="text-slate-400">Explicit consent processing, pseudonymization for secondary analytics, right of rectification.</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                  ENFORCED
                </span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">ISO 27799:2016 Health Informatics Security</strong>
                  <div className="text-slate-400">Health-specific information security management, audit logging, break-glass elevation audit.</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                  ALIGNED
                </span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div>
                  <strong className="text-slate-200">HL7 / FHIR R4 Interoperability</strong>
                  <div className="text-slate-400">Standardized clinical concept export (Condition, MedicationStatement, Observation).</div>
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
