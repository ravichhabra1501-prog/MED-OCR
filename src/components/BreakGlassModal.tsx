import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, X, Check, Lock } from 'lucide-react';
import { Patient, UserProfile } from '../types/clinical';

interface BreakGlassModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  patient: Patient;
  onConfirmBreakGlass: (reason: string) => void;
}

const EMERGENCY_REASONS = [
  'Immediate life-threat / Acute cardiopulmonary resuscitation in progress',
  'Unconscious or incapacitated patient with no surrogate decision-maker',
  'Severe multiple trauma ingress / Trauma Bay Alpha protocol activation',
  'Emergency surgical intervention required without prior consent access',
  'Stat medication verification for anaphylactic shock / toxicology crisis',
];

export const BreakGlassModal: React.FC<BreakGlassModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  patient,
  onConfirmBreakGlass,
}) => {
  const [selectedReason, setSelectedReason] = useState<string>(EMERGENCY_REASONS[0]);
  const [customReason, setCustomReason] = useState<string>('');
  const [acknowledged, setAcknowledged] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!acknowledged) return;
    const finalReason = customReason.trim() ? `${selectedReason} - ${customReason}` : selectedReason;
    onConfirmBreakGlass(finalReason);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border-2 border-red-600/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-xs">
        {/* Header */}
        <div className="bg-red-950/80 border-b border-red-800/80 px-6 py-4 flex items-center justify-between text-red-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/40">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white">Emergency Break-Glass Access Elevation</h2>
              <p className="text-[11px] text-red-300">Mandatory Clinical Justification & Audit Log Trigger</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-red-300 hover:text-white p-1 rounded-lg hover:bg-red-900/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="p-3 rounded-xl bg-red-950/30 border border-red-800/50 text-red-200 text-xs leading-relaxed">
            <strong className="text-white block mb-1">Legal &amp; Clinical Notice (DPDP Act 2023 Sec 7 &amp; ABDM):</strong>
            You are requesting emergency override access to <span className="font-bold text-white">{patient.name} ({patient.mrn} {patient.abhaId ? `• ABHA: ${patient.abhaId}` : ''})</span>.
            This action bypasses standard departmental access controls pursuant to DPDP Act 2023 Section 7 (Medical Emergency Processing) and is permanently logged in the NABH/ABDM clinical audit registry.
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Select Primary Clinical Emergency Rationale:
            </label>
            <div className="space-y-1.5">
              {EMERGENCY_REASONS.map((r, i) => (
                <label
                  key={i}
                  className={`flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    selectedReason === r
                      ? 'bg-red-950/40 border-red-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    checked={selectedReason === r}
                    onChange={() => setSelectedReason(r)}
                    className="mt-0.5 text-red-600 focus:ring-red-500"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Additional Clinical Context (Optional):
            </label>
            <input
              type="text"
              placeholder="e.g. Attending on call: Dr. Arvind Swaminathan, emergency CCU..."
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              className="w-full bg-slate-950 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs"
            />
          </div>

          <label className="flex items-start gap-2 pt-2 border-t border-slate-800 cursor-pointer text-slate-300 text-[11px]">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 text-red-600 rounded focus:ring-red-500"
            />
            <span>
              I attest under penalty of administrative and legal sanction that this emergency break-glass elevation is medically required for immediate patient life, limb, or organ preservation.
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-850 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!acknowledged}
            className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold transition-colors disabled:opacity-40 flex items-center gap-1.5 shadow-lg shadow-red-600/30"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Confirm & Activate Break-Glass</span>
          </button>
        </div>
      </div>
    </div>
  );
};
