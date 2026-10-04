import React, { useState, useEffect } from 'react';
import {
  Activity,
  Pill,
  TestTube2,
  AlertTriangle,
  Stethoscope,
  Scissors,
  CheckCircle,
  Clock,
  ExternalLink,
  Edit2,
  ThumbsUp,
  XCircle,
  FileCheck2,
  ShieldAlert,
  HelpCircle,
  Search,
  FileText,
  Save,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Sparkles,
  ClipboardList,
  PlusCircle,
} from 'lucide-react';
import {
  AllergyEntity,
  DiagnosisEntity,
  LabResultEntity,
  MedicationEntity,
  MedicalDocument,
  ProcedureEntity,
  UserRole,
  VitalSignEntity,
  NegationEntity,
  Patient,
} from '../types/clinical';

interface EntityInspectorProps {
  document: MedicalDocument;
  selectedEntityId: string | null;
  onSelectEntity: (entityId: string | null) => void;
  onApproveEntity: (entityType: string, entityId: string) => void;
  onModifyEntity: (entityType: string, entityId: string, updatedData: any) => void;
  userRole: UserRole;
  patient?: Patient;
  longitudinalNotes?: string;
  onSaveLongitudinalNotes?: (notes: string) => void;
  doctorName?: string;
}

export const EntityInspector: React.FC<EntityInspectorProps> = ({
  document,
  selectedEntityId,
  onSelectEntity,
  onApproveEntity,
  onModifyEntity,
  userRole,
  patient,
  longitudinalNotes = '',
  onSaveLongitudinalNotes,
  doctorName,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'diagnoses' | 'medications' | 'labs' | 'allergies' | 'vitals' | 'negations' | 'notes'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingEntityId, setEditingEntityId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  // Doctor Longitudinal Notes state (persists across document views)
  const [localNotes, setLocalNotes] = useState<string>(longitudinalNotes);
  const [isNotesExpanded, setIsNotesExpanded] = useState<boolean>(true);
  const [showSaveToast, setShowSaveToast] = useState<boolean>(false);
  const [lastSavedTimestamp, setLastSavedTimestamp] = useState<string>('Synced with patient record');

  // Sync when patient changes or longitudinalNotes prop updates
  useEffect(() => {
    setLocalNotes(longitudinalNotes);
  }, [longitudinalNotes, patient?.id]);

  const handleNotesChange = (text: string) => {
    setLocalNotes(text);
    if (onSaveLongitudinalNotes) {
      onSaveLongitudinalNotes(text);
    }
  };

  const handleManualSave = () => {
    if (onSaveLongitudinalNotes) {
      onSaveLongitudinalNotes(localNotes);
    }
    setLastSavedTimestamp(`Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 2500);
  };

  // Quick insertion helpers for doctor notes
  const insertTemplate = (templateText: string) => {
    const updated = localNotes ? `${localNotes}\n\n${templateText}` : templateText;
    setLocalNotes(updated);
    if (onSaveLongitudinalNotes) {
      onSaveLongitudinalNotes(updated);
    }
  };

  // Insert currently selected clinical entity into longitudinal notes
  const insertSelectedEntityFinding = () => {
    if (!selectedEntityId) return;

    // Search across document entities
    const diag = document.diagnoses.find((d) => d.id === selectedEntityId);
    if (diag) {
      insertTemplate(`• Finding [Diagnosis]: ${diag.normalizedName || diag.text} (ICD-10: ${diag.icd10Code}) - ${diag.clinicalStatus} (Confidence: ${Math.round(diag.confidence * 100)}%)`);
      return;
    }

    const med = document.medications.find((m) => m.id === selectedEntityId);
    if (med) {
      insertTemplate(`• Finding [Medication]: ${med.normalizedName || med.text} ${med.dose} ${med.route} ${med.frequency} (RxNorm: ${med.rxNormCode}) - Indication: ${med.indication || 'N/A'}`);
      return;
    }

    const lab = document.labResults.find((l) => l.id === selectedEntityId);
    if (lab) {
      insertTemplate(`• Finding [Lab Result]: ${lab.testName} = ${lab.value} ${lab.unit} (Ref: ${lab.referenceRange}) - Status: ${lab.status.toUpperCase()} (LOINC: ${lab.loincCode})`);
      return;
    }

    const alg = document.allergies.find((a) => a.id === selectedEntityId);
    if (alg) {
      insertTemplate(`• Finding [Allergy]: ${alg.substance} - Reaction: ${alg.reaction} (Severity: ${alg.severity})`);
      return;
    }

    const vit = document.vitalSigns.find((v) => v.id === selectedEntityId);
    if (vit) {
      insertTemplate(`• Finding [Vital Sign]: ${vit.name} = ${vit.value} ${vit.unit} (${vit.status})`);
      return;
    }
  };

  const isClinician = ['DOCTOR', 'NURSE', 'PHARMACIST', 'LAB_TECHNICIAN', 'HOSPITAL_ADMIN'].includes(userRole);

  const getConfidenceBadge = (confidence: number) => {
    const percent = Math.round(confidence * 100);
    if (percent >= 90) {
      return (
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
          {percent}% conf
        </span>
      );
    }
    if (percent >= 75) {
      return (
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800">
          {percent}% review
        </span>
      );
    }
    return (
      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800">
        {percent}% low
      </span>
    );
  };

  const getLabStatusBadge = (status: string) => {
    switch (status) {
      case 'critical_high':
      case 'critical_low':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white animate-pulse">
            CRITICAL {status.replace('critical_', '').toUpperCase()}
          </span>
        );
      case 'high':
        return (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
            HIGH
          </span>
        );
      case 'low':
        return (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/40">
            LOW
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
            NORMAL
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden">
      {/* Header & Category Switcher */}
      <div className="p-4 bg-slate-800/90 border-b border-slate-700/80">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-400" />
            <span className="font-bold text-sm text-slate-100">
              Clinical Entity Extraction
            </span>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-teal-400 border border-slate-700">
            {document.diagnoses.length +
              document.medications.length +
              document.labResults.length +
              document.allergies.length +
              document.vitalSigns.length}{' '}
            entities
          </span>
        </div>

        {/* Search input */}
        <div className="relative mb-3">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Filter entities by name or ICD/LOINC/RxNorm..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs scrollbar-none">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors ${
              activeTab === 'all'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            All Entities
          </button>
          <button
            onClick={() => setActiveTab('diagnoses')}
            className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
              activeTab === 'diagnoses'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span>Diagnoses</span>
            <span className="px-1 text-[10px] rounded bg-slate-900/60">{document.diagnoses.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('medications')}
            className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
              activeTab === 'medications'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span>Medications</span>
            <span className="px-1 text-[10px] rounded bg-slate-900/60">{document.medications.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('labs')}
            className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
              activeTab === 'labs'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span>Labs</span>
            <span className="px-1 text-[10px] rounded bg-slate-900/60">{document.labResults.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('allergies')}
            className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
              activeTab === 'allergies'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span>Allergies</span>
            <span className="px-1 text-[10px] rounded bg-slate-900/60">{document.allergies.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('negations')}
            className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
              activeTab === 'negations'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span>Pertinent Negatives</span>
            <span className="px-1 text-[10px] rounded bg-slate-900/60">{document.negations.length}</span>
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'notes'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-950/40 text-amber-300 border border-amber-800/60 hover:bg-amber-900/50'
            }`}
            title="View and edit longitudinal notes for this patient across all documents"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Doctor Notes</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400" title="Persists across document views" />
          </button>
        </div>
      </div>

      {/* Entity Cards & Longitudinal Notes Scrollable List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* DOCTOR'S LONGITUDINAL PATIENT NOTES COMPONENT (PERSISTS ACROSS DOCUMENT VIEWS) */}
        {(activeTab === 'all' || activeTab === 'notes') && (
          <div className="bg-slate-950 border border-amber-900/60 rounded-2xl p-3.5 shadow-lg space-y-2.5 mb-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                  <ClipboardList className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-white">Doctor's Longitudinal Patient Notes</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                      PERSISTS ACROSS DOCS
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Active Patient: <strong className="text-slate-200">{patient?.name || 'Active Patient'}</strong> ({patient?.mrn || 'MRN'}) • Current View: <span className="font-mono text-teal-400">{document.id}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsNotesExpanded(!isNotesExpanded)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                  title={isNotesExpanded ? 'Collapse notes' : 'Expand notes'}
                >
                  {isNotesExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Expanded Content with Textarea */}
            {isNotesExpanded && (
              <div className="space-y-2.5 pt-1">
                {/* Quick Clinical Template Chips & Selected Entity Insertion */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] bg-slate-900/70 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px] font-semibold">Templates:</span>
                  <button
                    type="button"
                    onClick={() => insertTemplate(`[Clinical Impression - ${new Date().toLocaleDateString()}]\n`)}
                    className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 font-mono text-[10px] transition-colors"
                  >
                    + Impression
                  </button>
                  <button
                    type="button"
                    onClick={() => insertTemplate(`[Clinical Plan & Next Steps]\n`)}
                    className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 font-mono text-[10px] transition-colors"
                  >
                    + Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => insertTemplate(`[Medication Reconciliation]\n`)}
                    className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 font-mono text-[10px] transition-colors"
                  >
                    + Med Reconcile
                  </button>
                  <button
                    type="button"
                    onClick={() => insertTemplate(`[Follow-Up Timeline]\n`)}
                    className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 font-mono text-[10px] transition-colors"
                  >
                    + Follow-Up
                  </button>

                  {selectedEntityId && (
                    <button
                      type="button"
                      onClick={insertSelectedEntityFinding}
                      className="px-2.5 py-0.5 rounded-lg bg-teal-950 text-teal-200 hover:bg-teal-900 border border-teal-600 font-mono text-[10px] flex items-center gap-1 transition-all ml-auto"
                      title="Append selected entity findings directly into longitudinal notes"
                    >
                      <PlusCircle className="w-3 h-3 text-teal-400" />
                      <span>Insert Selected Finding</span>
                    </button>
                  )}
                </div>

                {/* The Persistent Longitudinal Text-Area Component */}
                <div className="relative">
                  <textarea
                    value={localNotes}
                    onChange={(e) => handleNotesChange(e.target.value)}
                    rows={activeTab === 'notes' ? 14 : 6}
                    placeholder="Enter doctor's longitudinal narrative, cross-document clinical synthesis, diagnostic impressions, and treatment trajectory notes for this patient..."
                    className="w-full bg-slate-900 text-slate-100 text-xs font-mono p-3 rounded-xl border border-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500/80 resize-y leading-relaxed shadow-inner placeholder:text-slate-500"
                  />
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <span>{localNotes.trim() ? localNotes.trim().split(/\s+/).length : 0} words</span>
                    <span>•</span>
                    <span>{localNotes.length} chars</span>
                    <span>•</span>
                    <span className="text-slate-500">{lastSavedTimestamp}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {showSaveToast && (
                      <span className="text-emerald-400 font-semibold flex items-center gap-1 animate-fadeIn">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Saved to Patient EMR!</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleManualSave}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition-colors shadow-sm"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Note to EMR</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {/* DIAGNOSES */}
        {(activeTab === 'all' || activeTab === 'diagnoses') && document.diagnoses.length > 0 && (
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Diagnoses & Clinical Findings (ICD-10-CM)</span>
            </div>
            {document.diagnoses
              .filter((d) =>
                searchQuery
                  ? d.normalizedName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    d.icd10Code.toLowerCase().includes(searchQuery.toLowerCase())
                  : true
              )
              .map((diag) => {
                const isSelected = selectedEntityId === diag.id;
                return (
                  <div
                    key={diag.id}
                    onClick={() => onSelectEntity(isSelected ? null : diag.id)}
                    className={`p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-950/80 border-blue-400 ring-2 ring-blue-500/40 shadow-lg'
                        : 'bg-slate-800/80 border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <span className="font-bold text-slate-100 text-sm">{diag.normalizedName}</span>
                        <div className="text-slate-400 text-[11px] mt-0.5">{diag.text}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-blue-400 font-bold px-2 py-0.5 rounded bg-blue-950 border border-blue-800 text-[11px]">
                          {diag.icd10Code}
                        </span>
                        {getConfidenceBadge(diag.confidence)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-700/60 text-[11px]">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 capitalize">
                        {diag.category}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 text-emerald-400 capitalize">
                        {diag.clinicalStatus}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEntity(diag.id);
                        }}
                        className="ml-auto text-teal-400 hover:text-teal-300 flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Source (Pg {diag.source?.page || 1})</span>
                      </button>
                    </div>

                    {diag.reviewStatus === 'approved' && (
                      <div className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                        <CheckCircle className="w-3 h-3" />
                        <span>Verified by {diag.reviewedBy || 'Attending Physician'}</span>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}

        {/* MEDICATIONS */}
        {(activeTab === 'all' || activeTab === 'medications') && document.medications.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Pill className="w-3.5 h-3.5" />
              <span>Medications & Prescriptions (RxNorm)</span>
            </div>
            {document.medications
              .filter((m) =>
                searchQuery
                  ? m.normalizedName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    m.dose.toLowerCase().includes(searchQuery.toLowerCase())
                  : true
              )
              .map((med) => {
                const isSelected = selectedEntityId === med.id;
                const isPendingReview = med.reviewStatus === 'pending';

                return (
                  <div
                    key={med.id}
                    onClick={() => onSelectEntity(isSelected ? null : med.id)}
                    className={`p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/80 border-emerald-400 ring-2 ring-emerald-500/40 shadow-lg'
                        : isPendingReview
                        ? 'bg-slate-800/90 border-amber-500/60 ring-1 ring-amber-500/20'
                        : 'bg-slate-800/80 border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-100 text-sm">{med.normalizedName}</span>
                          {med.isHighRisk && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-red-900 text-red-200 border border-red-700">
                              HIGH RISK
                            </span>
                          )}
                        </div>
                        <div className="text-slate-300 font-mono text-[11px] mt-0.5">
                          Dose: <strong className="text-emerald-300">{med.dose}</strong> • Route: {med.route} • Freq: {med.frequency}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-[11px]">
                          Rx:{med.rxNormCode}
                        </span>
                        {getConfidenceBadge(med.confidence)}
                      </div>
                    </div>

                    {isPendingReview && (
                      <div className="mt-2 p-2 rounded-lg bg-amber-950/60 border border-amber-700/60 text-amber-200 text-[11px] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>{med.reviewNotes || 'Low confidence OCR extraction. Review required.'}</span>
                        </div>
                        {isClinician && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onApproveEntity('medication', med.id);
                            }}
                            className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] shrink-0"
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-700/60 text-[11px]">
                      {med.indication && (
                        <span className="text-slate-400 truncate max-w-[200px]">
                          Indication: {med.indication}
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEntity(med.id);
                        }}
                        className="ml-auto text-teal-400 hover:text-teal-300 flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Source (Pg {med.source?.page || 2})</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* LABORATORY RESULTS */}
        {(activeTab === 'all' || activeTab === 'labs') && document.labResults.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <TestTube2 className="w-3.5 h-3.5" />
              <span>Laboratory & Diagnostic Panels (LOINC)</span>
            </div>
            {document.labResults
              .filter((l) =>
                searchQuery
                  ? l.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    l.loincCode.toLowerCase().includes(searchQuery.toLowerCase())
                  : true
              )
              .map((lab) => {
                const isSelected = selectedEntityId === lab.id;

                return (
                  <div
                    key={lab.id}
                    onClick={() => onSelectEntity(isSelected ? null : lab.id)}
                    className={`p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-950/80 border-amber-400 ring-2 ring-amber-500/40 shadow-lg'
                        : lab.status.includes('critical')
                        ? 'bg-red-950/30 border-red-500/60 ring-1 ring-red-500/30'
                        : 'bg-slate-800/80 border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <div className="font-bold text-slate-100 text-sm">{lab.testName}</div>
                        <div className="text-[11px] text-slate-400">{lab.normalizedName}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {getLabStatusBadge(lab.status)}
                        {getConfidenceBadge(lab.confidence)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 my-2 p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px]">
                      <div>
                        <span className="text-slate-400">Result Value: </span>
                        <strong className="text-slate-100 font-mono text-xs">
                          {lab.value} {lab.unit}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Ref Range: </span>
                        <span className="text-slate-300 font-mono text-xs">{lab.referenceRange}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span className="font-mono text-teal-400">LOINC: {lab.loincCode}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEntity(lab.id);
                        }}
                        className="text-teal-400 hover:text-teal-300 flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Source (Pg {lab.source?.page || 2})</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* ALLERGIES */}
        {(activeTab === 'all' || activeTab === 'allergies') && document.allergies.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Allergies & Contraindications</span>
            </div>
            {document.allergies.map((alg) => {
              const isSelected = selectedEntityId === alg.id;

              return (
                <div
                  key={alg.id}
                  onClick={() => onSelectEntity(isSelected ? null : alg.id)}
                  className={`p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-rose-950/80 border-rose-400 ring-2 ring-rose-500/40 shadow-lg'
                      : alg.isCritical
                      ? 'bg-red-950/30 border-red-500/60'
                      : 'bg-slate-800/80 border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100 text-sm">{alg.substance}</span>
                        {alg.isCritical && (
                          <span className="px-1.5 py-0.2 rounded bg-red-600 text-white font-bold text-[9px] uppercase tracking-wider">
                            CRITICAL ALLERGY
                          </span>
                        )}
                        {alg.negation && (
                          <span className="px-1.5 py-0.2 rounded bg-slate-700 text-slate-300 font-bold text-[9px]">
                            NO ADVERSE REACTION
                          </span>
                        )}
                      </div>
                      <div className="text-slate-300 text-[11px] mt-0.5">Reaction: {alg.reaction}</div>
                    </div>
                    {getConfidenceBadge(alg.confidence)}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-700/60">
                    <span className="capitalize font-medium text-rose-300">Severity: {alg.severity}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEntity(alg.id);
                      }}
                      className="text-teal-400 hover:text-teal-300 flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Source (Pg {alg.source?.page || 1})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PERTINENT NEGATIVES */}
        {(activeTab === 'all' || activeTab === 'negations') && document.negations.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Pertinent Negative Findings (Negation Safeguards)</span>
            </div>
            {document.negations.map((neg) => {
              const isSelected = selectedEntityId === neg.id;

              return (
                <div
                  key={neg.id}
                  onClick={() => onSelectEntity(isSelected ? null : neg.id)}
                  className={`p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-purple-950/80 border-purple-400 ring-2 ring-purple-500/40 shadow-lg'
                      : 'bg-slate-800/80 border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-semibold text-purple-300 text-xs">{neg.concept}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800">
                      NEGATED
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 italic bg-slate-950 p-2 rounded border border-slate-800 mb-1.5">
                    "{neg.originalText}"
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Clinical Meaning: <strong className="text-slate-200">{neg.clinicalInterpretation}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
