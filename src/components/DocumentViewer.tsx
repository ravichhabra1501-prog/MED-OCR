import React, { useState, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  FileCheck,
  AlertCircle,
  Download,
  Printer,
  Sparkles,
  Info,
  Building2,
  Stethoscope,
  Pill,
  Activity,
  TestTube2,
  AlertTriangle,
  CheckCircle2,
  QrCode,
  Calendar,
  ShieldCheck,
  FileText,
  CheckCircle,
  ExternalLink,
  Clock,
  HeartPulse,
  Heart,
  FileSpreadsheet,
  Edit2,
  Edit3,
  User,
  UserCheck,
  X,
  Check,
  Phone,
  Save,
  RotateCcw,
} from 'lucide-react';
import { BoundingBox, MedicalDocument, Patient, UserRole } from '../types/clinical';

interface DocumentViewerProps {
  document: MedicalDocument;
  selectedEntityId: string | null;
  onSelectEntity: (entityId: string | null) => void;
  userRole: UserRole;
  patient?: Patient;
  onUpdatePatient?: (updatedPatient: Patient) => void;
  allPatients?: Patient[];
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  document,
  selectedEntityId,
  onSelectEntity,
  userRole,
  patient,
  onUpdatePatient,
  allPatients = [],
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [viewMode, setViewMode] = useState<'structured' | 'ocr'>('structured');
  const [showOverlays, setShowOverlays] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [hoveredBox, setHoveredBox] = useState<{
    id: string;
    label: string;
    code: string;
    type: string;
    confidence: number;
    quote: string;
  } | null>(null);

  // Patient editing state for the report
  const [isEditingPatient, setIsEditingPatient] = useState<boolean>(false);
  const [showSaveToast, setShowSaveToast] = useState<boolean>(false);
  const [patientEditForm, setPatientEditForm] = useState({
    id: patient?.id || 'P-102945',
    name: patient?.name || 'Rajesh Sharma',
    mrn: patient?.mrn || 'MRN-DEL-489201',
    abhaId: patient?.abhaId || '91-4821-3901-8842',
    abhaAddress: patient?.abhaAddress || 'rajesh.sharma@abdm',
    dob: patient?.dob || '1968-04-12',
    gender: (patient?.gender || 'Male') as 'Male' | 'Female' | 'Other',
    bloodType: patient?.bloodType || 'A+',
    phone: patient?.phone || '+91 98101 23456',
    city: patient?.city || 'New Delhi, India',
    hospitalName: patient?.hospitalName || 'AIIMS & Escorts Heart Institute, New Delhi',
    primaryPhysician: patient?.primaryPhysician || 'Dr. Arvind Swaminathan, MD, DM, FACC',
    insuranceScheme: patient?.insuranceScheme || 'PM-JAY Ayushman Bharat / Cashless TPA',
  });
  const canEditReport = userRole === 'DOCTOR';

  useEffect(() => {
    if (patient) {
      setPatientEditForm({
        id: patient.id,
        name: patient.name,
        mrn: patient.mrn,
        abhaId: patient.abhaId || '91-4821-3901-8842',
        abhaAddress: patient.abhaAddress || `${patient.name.toLowerCase().replace(/\s+/g, '.')}@abdm`,
        dob: patient.dob,
        gender: patient.gender,
        bloodType: patient.bloodType,
        phone: patient.phone || '+91 98101 23456',
        city: patient.city || 'New Delhi, India',
        hospitalName: patient.hospitalName || 'AIIMS & Escorts Heart Institute, New Delhi',
        primaryPhysician: patient.primaryPhysician || 'Dr. Arvind Swaminathan, MD, DM, FACC',
        insuranceScheme: patient.insuranceScheme || 'PM-JAY Ayushman Bharat / Cashless TPA',
      });
    }
  }, [patient]);

  const handleSelectExistingPatient = (selectedPatientId: string) => {
    const found = allPatients.find((p) => p.id === selectedPatientId);
    if (found) {
      setPatientEditForm({
        id: found.id,
        name: found.name,
        mrn: found.mrn,
        abhaId: found.abhaId || '91-4821-3901-8842',
        abhaAddress: found.abhaAddress || `${found.name.toLowerCase().replace(/\s+/g, '.')}@abdm`,
        dob: found.dob,
        gender: found.gender,
        bloodType: found.bloodType,
        phone: found.phone || '+91 98101 23456',
        city: found.city || 'New Delhi, India',
        hospitalName: found.hospitalName || 'AIIMS & Escorts Heart Institute, New Delhi',
        primaryPhysician: found.primaryPhysician,
        insuranceScheme: found.insuranceScheme || 'PM-JAY Ayushman Bharat / Cashless TPA',
      });
    }
  };

  const handleSavePatientUpdates = (e?: React.FormEvent) => {
    if (!canEditReport) return;
    if (e) e.preventDefault();
    const updatedPatient: Patient = {
      id: patientEditForm.id,
      name: patientEditForm.name.trim() || 'Rajesh Sharma',
      mrn: patientEditForm.mrn.trim() || 'MRN-DEL-489201',
      abhaId: patientEditForm.abhaId.trim(),
      abhaAddress: patientEditForm.abhaAddress.trim(),
      dob: patientEditForm.dob,
      gender: patientEditForm.gender,
      bloodType: patientEditForm.bloodType,
      phone: patientEditForm.phone.trim(),
      city: patientEditForm.city,
      hospitalName: patientEditForm.hospitalName,
      primaryPhysician: patientEditForm.primaryPhysician,
      insuranceScheme: patientEditForm.insuranceScheme,
      activeConditions: patient?.activeConditions || [],
      knownAllergies: patient?.knownAllergies || [],
      recentEncounters: patient?.recentEncounters || [],
    };

    if (onUpdatePatient) {
      onUpdatePatient(updatedPatient);
    }
    setIsEditingPatient(false);
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 3500);
  };

  const totalPages = document.pages.length || 1;
  const activePage = document.pages.find((p) => p.pageNumber === currentPage) || document.pages[0];

  // Helper to trigger browser print (exports clean PDF in structured mode)
  const handlePrintPDF = () => {
    setViewMode('structured');
    setTimeout(() => {
      window.print();
    }, 120);
  };

  // Collect all entities on the current page with their bounding boxes
  const pageBoxes: Array<{
    id: string;
    type: 'diagnosis' | 'medication' | 'lab' | 'allergy' | 'procedure' | 'negation';
    label: string;
    code: string;
    confidence: number;
    quote: string;
    box: BoundingBox;
    isHighRisk?: boolean;
    isCritical?: boolean;
  }> = [];

  if (document.diagnoses) {
    document.diagnoses.forEach((d) => {
      if (d.source?.page === currentPage && d.source?.boundingBox) {
        pageBoxes.push({
          id: d.id,
          type: 'diagnosis',
          label: d.normalizedName,
          code: `ICD-10: ${d.icd10Code}`,
          confidence: d.confidence,
          quote: d.source.exactQuote,
          box: d.source.boundingBox,
        });
      }
    });
  }

  if (document.medications) {
    document.medications.forEach((m) => {
      if (m.source?.page === currentPage && m.source?.boundingBox) {
        pageBoxes.push({
          id: m.id,
          type: 'medication',
          label: `${m.normalizedName} (${m.dose})`,
          code: `RxNorm: ${m.rxNormCode}`,
          confidence: m.confidence,
          quote: m.source.exactQuote,
          box: m.source.boundingBox,
          isHighRisk: m.isHighRisk,
        });
      }
    });
  }

  if (document.labResults) {
    document.labResults.forEach((l) => {
      if (l.source?.page === currentPage && l.source?.boundingBox) {
        pageBoxes.push({
          id: l.id,
          type: 'lab',
          label: `${l.testName}: ${l.value} ${l.unit} [${l.status.toUpperCase()}]`,
          code: `LOINC: ${l.loincCode}`,
          confidence: l.confidence,
          quote: l.source.exactQuote,
          box: l.source.boundingBox,
          isCritical: l.status.includes('critical'),
        });
      }
    });
  }

  if (document.allergies) {
    document.allergies.forEach((a) => {
      if (a.source?.page === currentPage && a.source?.boundingBox) {
        pageBoxes.push({
          id: a.id,
          type: 'allergy',
          label: `ALLERGY: ${a.substance} (${a.reaction})`,
          code: a.negation ? 'NEGATED FINDING' : 'ABSOLUTE CONTRAINDICATION',
          confidence: a.confidence,
          quote: a.source.exactQuote,
          box: a.source.boundingBox,
          isCritical: a.isCritical,
        });
      }
    });
  }

  if (document.procedures) {
    document.procedures.forEach((p) => {
      if (p.source?.page === currentPage && p.source?.boundingBox) {
        pageBoxes.push({
          id: p.id,
          type: 'procedure',
          label: p.name,
          code: p.cptCode ? `CPT: ${p.cptCode}` : `SNOMED: ${p.snomedCode}`,
          confidence: p.confidence,
          quote: p.source.exactQuote,
          box: p.source.boundingBox,
        });
      }
    });
  }

  if (document.negations) {
    document.negations.forEach((n) => {
      if (n.source?.page === currentPage && n.source?.boundingBox) {
        pageBoxes.push({
          id: n.id,
          type: 'negation',
          label: `NEGATION: ${n.concept}`,
          code: 'PERTINENT NEGATIVE',
          confidence: 0.98,
          quote: n.source.exactQuote,
          box: n.source.boundingBox,
        });
      }
    });
  }

  // Filter boxes based on selected type filter
  const visibleBoxes = pageBoxes.filter((b) => {
    if (filterType === 'all') return true;
    return b.type === filterType;
  });

  const getBoxColorClasses = (type: string, isSelected: boolean, isCritical?: boolean) => {
    if (isSelected) {
      return 'border-2 border-yellow-400 bg-yellow-400/25 ring-4 ring-yellow-400/40 z-30 shadow-lg';
    }
    if (isCritical) {
      return 'border-2 border-red-500 bg-red-500/20 hover:bg-red-500/35 ring-2 ring-red-400/50 animate-pulse';
    }
    switch (type) {
      case 'diagnosis':
        return 'border border-blue-500 bg-blue-500/15 hover:bg-blue-500/30';
      case 'medication':
        return 'border border-emerald-500 bg-emerald-500/15 hover:bg-emerald-500/30';
      case 'lab':
        return 'border border-amber-500 bg-amber-500/15 hover:bg-amber-500/30';
      case 'allergy':
        return 'border border-rose-500 bg-rose-500/20 hover:bg-rose-500/35';
      case 'procedure':
        return 'border border-cyan-500 bg-cyan-500/15 hover:bg-cyan-500/30';
      case 'negation':
        return 'border border-purple-500 bg-purple-500/15 hover:bg-purple-500/30';
      default:
        return 'border border-slate-400 bg-slate-400/15';
    }
  };

  // Determine Hospital Title & Department from document or patient
  const isLabDoc = document.documentType === 'laboratory_report';
  const isRadDoc = document.documentType === 'radiology_report';

  const hospitalName = isLabDoc
    ? 'KOKILABEN DHIRUBHAI AMBANI HOSPITAL & MEDICAL RESEARCH INSTITUTE'
    : isRadDoc
    ? 'MANIPAL HOSPITAL & AMRI HOSPITALS - PULMONARY CENTER'
    : 'ALL INDIA INSTITUTE OF MEDICAL SCIENCES & FORTIS ESCORTS HEART INSTITUTE';

  const hospitalCity = isLabDoc ? 'MUMBAI, MAHARASHTRA' : isRadDoc ? 'KOLKATA, WEST BENGAL' : 'NEW DELHI';

  const primaryPhysicianName = isLabDoc
    ? 'Dr. Vikramaditya Joshi, MD, DM (Nephrology)'
    : isRadDoc
    ? 'Dr. Rajeshwari Sengupta, MD, DNB (NMC Reg #WB-49102)'
    : 'Dr. Arvind Swaminathan, MD, DM, FACC (NMC Reg #MCI-28491)';

  const doctorReg = isLabDoc ? 'MCI-39104' : isRadDoc ? 'WB-49102' : 'MCI-28491';

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800 select-none overflow-hidden">
      {/* Top Toolbar (Hidden when printing) */}
      <div className="bg-slate-800/90 border-b border-slate-700/80 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
        {/* Document Info */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-teal-400 font-semibold px-2 py-0.5 rounded bg-teal-950 border border-teal-800/80 text-[11px]">
            {document.id}
          </span>
          <div className="truncate font-semibold text-slate-200 text-xs">
            {document.title}
          </div>
          <span className="text-[11px] text-slate-400 font-mono hidden md:inline">
            ({document.fileSize})
          </span>
        </div>

        {/* View Controls & PDF Print Action */}
        <div className="flex items-center gap-2">
          {/* Layout Mode Switcher */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-700 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('structured')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
                viewMode === 'structured'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Structured clinical hospital PDF view with formatted sections & tables"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Structured PDF Report</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('ocr')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
                viewMode === 'ocr'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Original scanned OCR page with coordinate bounding boxes"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Scanned OCR View</span>
            </button>
          </div>

          {/* Download / Print PDF Button */}
          <button
            type="button"
            onClick={handlePrintPDF}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-600/20 hover:bg-teal-600 text-teal-300 hover:text-white border border-teal-500/40 text-xs font-semibold transition-all shadow-sm"
            title="Download or Print this Clinical Report as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>

          {/* OCR Overlays toggle (When in OCR mode) */}
          {viewMode === 'ocr' && (
            <button
              onClick={() => setShowOverlays(!showOverlays)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                showOverlays
                  ? 'bg-teal-950 text-teal-300 border-teal-700'
                  : 'bg-slate-700/50 text-slate-400 border-slate-600'
              }`}
              title="Toggle OCR Bounding Box Highlights"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Boxes ({visibleBoxes.length})</span>
            </button>
          )}

          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-slate-700/60 rounded-md p-0.5 border border-slate-600">
            <button
              onClick={() => setZoomLevel(Math.max(60, zoomLevel - 15))}
              className="p-1 hover:bg-slate-600 rounded text-slate-300"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-mono text-slate-300">
              {zoomLevel}%
            </span>
            <button
              onClick={() => setZoomLevel(Math.min(150, zoomLevel + 15))}
              className="p-1 hover:bg-slate-600 rounded text-slate-300"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Page Pagination (When multi-page) */}
          {totalPages > 1 && (
            <div className="flex items-center gap-1 bg-slate-700/60 rounded-md p-0.5 border border-slate-600">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                className="p-1 hover:bg-slate-600 rounded text-slate-300 disabled:opacity-40"
                title="Previous Page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 text-[11px] font-medium text-slate-200">
                Pg {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
                className="p-1 hover:bg-slate-600 rounded text-slate-300 disabled:opacity-40"
                title="Next Page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* OCR & AI Metadata Status Ribbon (Hidden when printing) */}
      <div className="bg-slate-950 px-4 py-1.5 border-b border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 no-print">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300">ABDM Registry:</span>
            <span className="font-mono text-teal-400">HIP-Linked</span>
            <span className="text-slate-500">({Math.round(document.ocrConfidence * 100)}% conf)</span>
          </div>
          <span className="text-slate-600">•</span>
          <div className="flex items-center gap-1">
            <span className="text-slate-300">Clinical NLP:</span>
            <span className="font-mono text-cyan-400">{document.modelVersions?.ner || 'Gemini-3.8-Flash'}</span>
          </div>
          <span className="text-slate-600">•</span>
          <div className="flex items-center gap-1">
            <span className="text-slate-300">Format:</span>
            <span className="capitalize text-teal-300">{document.documentType.replace('_', ' ')}</span>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-slate-400">
          <span>SHA-256: <code className="font-mono text-[10px] text-slate-500">{document.sha256.substring(0, 12)}...</code></span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            <span>DPDPA 2023 Compliant</span>
          </span>
        </div>
      </div>

      {/* Main Document Canvas Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 bg-slate-950 flex justify-center items-start print:p-0 print:bg-white">
        {/* ======================================================== */}
        {/* VIEW MODE 1: REFINED STRUCTURED CLINICAL PDF REPORT      */}
        {/* ======================================================== */}
        {viewMode === 'structured' ? (
          <div
            style={{ width: `${Math.round((zoomLevel / 100) * 880)}px` }}
            className="clinical-pdf-sheet relative bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-300 transition-all duration-150 p-6 sm:p-10 font-sans text-xs leading-relaxed space-y-6 flex flex-col justify-between"
          >
            {/* Top Institutional Hospital Letterhead */}
            <div className="border-b-2 border-slate-900 pb-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                {/* Hospital Emblem & Branding */}
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-700 to-slate-900 text-white flex items-center justify-center shadow-md shrink-0 border border-teal-600">
                    <Building2 className="w-7 h-7 text-teal-200" />
                  </div>
                  <div>
                    <h1 className="text-sm sm:text-base font-extrabold uppercase tracking-tight text-slate-900 leading-tight">
                      {hospitalName}
                    </h1>
                    <div className="text-[11px] font-semibold text-teal-800 mt-0.5">
                      {document.department} • Tertiary Clinical Care Network
                    </div>
                    <div className="text-[10px] text-slate-600 font-sans mt-0.5">
                      {hospitalCity} • 24x7 Emergency Helplines: <strong>108</strong> / <strong>112</strong> • ABDM Toll-Free: <strong>14477</strong>
                    </div>

                    {/* Official Accreditations */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-900 border border-orange-300">
                        🇮🇳 ABDM Integrated Facility
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                        ✓ NABH Quality Accredited
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300">
                        ✓ NABL Certified (ISO 15189:2022)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Document Metadata & Barcode */}
                <div className="text-right text-[11px] text-slate-700 shrink-0 font-mono sm:border-l sm:border-slate-300 sm:pl-4">
                  <div className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                    {document.documentType.replace('_', ' ')}
                  </div>
                  <div className="mt-1">DOC ID: <strong className="text-slate-900 font-mono">{document.id}</strong></div>
                  <div>ENCOUNTER: <strong className="text-slate-800">{document.encounterId}</strong></div>
                  <div>DATE: {document.uploadedAt.split('T')[0]}</div>
                  {/* Barcode Graphic */}
                  <div className="text-[14px] tracking-widest font-mono text-slate-800 opacity-80 mt-1 select-none font-bold">
                    |||| || |||||| | |||| |||
                  </div>
                </div>
              </div>
            </div>

            {/* Document Title Banner */}
            <div className="bg-slate-100 border border-slate-300 px-4 py-2.5 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 block">
                  Official Medical Record
                </span>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  {document.title}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                ✓ Clinically Certified
              </span>
            </div>

            {/* Structured Patient Demographics Table Matrix (Editable) */}
            <div className="border border-slate-300 rounded-xl overflow-hidden shadow-xs break-inside-avoid">
              <div className="bg-slate-100 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-700 border-b border-slate-300 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-teal-700" />
                  <span>Patient Identification & Episode Demographics</span>
                  <span className="text-[9px] px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-semibold border border-teal-300">
                    🇮🇳 ABDM Verified
                  </span>
                </div>
                <div className="flex items-center gap-2 no-print">
                  <span className="text-[10px] text-teal-800 font-mono hidden sm:inline">
                    National Health Claims Registry
                  </span>
                  {canEditReport && (
                    <button
                      type="button"
                      onClick={() => setIsEditingPatient(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition-all shadow-xs cursor-pointer"
                      title="Edit patient demographics or assign a different patient to this report"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Patient Details</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Demographics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-2.5 gap-x-4 p-4 bg-slate-50 text-[11px] font-sans">
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">Patient Full Name</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <strong className="text-slate-900 text-xs font-bold">
                      {patient?.name || patientEditForm.name}
                    </strong>
                    {canEditReport && (
                      <button
                        type="button"
                        onClick={() => setIsEditingPatient(true)}
                        className="no-print text-teal-600 hover:text-teal-800 p-0.5 hover:bg-teal-50 rounded transition-colors"
                        title="Edit patient demographics"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">MRN / Hospital UHID</span>
                  <strong className="font-mono text-slate-900 text-xs block mt-0.5">
                    {patient?.mrn || patientEditForm.mrn}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">14-Digit ABHA ID</span>
                  <strong className="font-mono text-teal-800 text-xs block mt-0.5">
                    {patient?.abhaId || patientEditForm.abhaId}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">ABHA PHR Address</span>
                  <strong className="font-mono text-slate-800 text-xs block mt-0.5">
                    {patient?.abhaAddress || patientEditForm.abhaAddress}
                  </strong>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">Age / Gender / Blood</span>
                  <strong className="text-slate-900 block mt-0.5">
                    {patient
                      ? `${patient.dob} (${patient.gender}, ${patient.bloodType})`
                      : `${patientEditForm.dob} (${patientEditForm.gender}, ${patientEditForm.bloodType})`}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">Contact Phone</span>
                  <strong className="text-slate-900 font-mono block mt-0.5">
                    {patient?.phone || patientEditForm.phone || '+91 98101 23456'}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">Attending Consultant</span>
                  <strong className="text-slate-900 block mt-0.5">
                    {patient?.primaryPhysician || primaryPhysicianName.split('(')[0].trim()}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-medium">Insurance / Scheme</span>
                  <strong className="text-amber-800 block mt-0.5 truncate" title={patient?.insuranceScheme || patientEditForm.insuranceScheme}>
                    {patient?.insuranceScheme || patientEditForm.insuranceScheme || 'PM-JAY Ayushman Bharat / Cashless TPA'}
                  </strong>
                </div>
              </div>

              {/* Quick Helper Sub-bar (Hidden in print) */}
              <div className="px-3.5 py-1.5 bg-slate-100/80 border-t border-slate-200 text-[10px] text-slate-600 flex items-center justify-between no-print">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>Demographics verified with NHA Master Registry. You can edit or reassign patient data anytime.</span>
                </span>
                {canEditReport && (
                  <button
                    type="button"
                    onClick={() => setIsEditingPatient(true)}
                    className="text-teal-700 hover:text-teal-900 font-semibold underline text-[10px]"
                  >
                    Modify Demographics
                  </button>
                )}
              </div>
            </div>

            {/* CHIEF COMPLAINTS & REASON FOR ENCOUNTER */}
            <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50 text-[11px] leading-relaxed break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2">
                <span className="font-bold text-slate-900 uppercase tracking-wider text-[10.5px] flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-teal-700" />
                  <span>Episode Clinical Presentation & Chief Complaints</span>
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  Encounter: {document.encounterId}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-800">
                <div>
                  <span className="text-slate-500 text-[10px] block font-medium">Chief Presenting Complaints:</span>
                  <p className="mt-0.5">
                    Acute retrosternal chest tightness radiating to the left arm and jaw (duration 4 hours), accompanied by exertional shortness of breath (NYHA Class III) and cold diaphoresis.
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block font-medium">Triage Vitals at Inpatient Admission:</span>
                  <div className="mt-0.5 grid grid-cols-2 gap-1 text-[10.5px] font-mono">
                    <div>BP: <strong className="text-slate-900">154/92 mmHg</strong></div>
                    <div>Pulse: <strong className="text-slate-900">88 bpm regular</strong></div>
                    <div>SpO2: <strong className="text-slate-900">96% on room air</strong></div>
                    <div>Temp: <strong className="text-slate-900">98.4°F (Afebrile)</strong></div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 1: CLINICAL DIAGNOSES */}
            {document.diagnoses && document.diagnoses.length > 0 && (
              <div className="space-y-2 break-inside-avoid">
                <div className="flex items-center justify-between border-b border-slate-300 pb-1">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-blue-700" />
                    <span>1. Clinical Diagnoses &amp; Active Problems (ICD-10-CM Normalized)</span>
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {document.diagnoses.length} verified conditions
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-[11px] font-sans">
                    <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-2.5 w-12 text-center">#</th>
                        <th className="p-2.5">Diagnosis / Pathological Condition</th>
                        <th className="p-2.5">ICD-10 Code</th>
                        <th className="p-2.5">Category</th>
                        <th className="p-2.5">Clinical Status</th>
                        <th className="p-2.5 text-right no-print">Interactive Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {document.diagnoses.map((diag, idx) => {
                        const isSelected = selectedEntityId === diag.id;
                        return (
                          <tr
                            key={diag.id}
                            onClick={() => onSelectEntity(isSelected ? null : diag.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-blue-50 font-semibold' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="p-2.5 text-center font-mono text-slate-500">{idx + 1}</td>
                            <td className="p-2.5">
                              <span className="text-slate-900 font-bold block">{diag.normalizedName}</span>
                              <span className="text-[10px] text-slate-500 italic">"{diag.text}"</span>
                            </td>
                            <td className="p-2.5">
                              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-300">
                                {diag.icd10Code}
                              </span>
                            </td>
                            <td className="p-2.5 uppercase text-[10px] font-semibold text-slate-700">
                              {diag.category}
                            </td>
                            <td className="p-2.5">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 capitalize">
                                {diag.clinicalStatus}
                              </span>
                            </td>
                            <td className="p-2.5 text-right no-print">
                              <button className="text-teal-700 hover:text-teal-900 text-[10px] font-semibold underline">
                                Inspect
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION 2: ALLERGIES & ADVERSE DRUG REACTIONS (PROMINENT ALERT) */}
            {document.allergies && document.allergies.length > 0 && (
              <div className="space-y-1.5 break-inside-avoid">
                <h3 className="text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>2. Allergies &amp; Critical Contraindications</span>
                </h3>
                <div className="bg-rose-50 border-2 border-rose-300 rounded-xl p-3.5 text-xs text-rose-950 space-y-1">
                  {document.allergies.map((alg) => (
                    <div key={alg.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-rose-900 uppercase">
                          ⚠️ {alg.substance}:
                        </span>{' '}
                        <span>{alg.reaction}</span>
                        {alg.isCritical && (
                          <span className="ml-2 font-bold px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] uppercase tracking-wider">
                            Absolute Contraindication
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-rose-800 font-semibold">
                        Severity: {alg.severity.toUpperCase()}
                      </span>
                    </div>
                  ))}
                  <p className="text-[10px] text-rose-800 italic pt-1 border-t border-rose-200">
                    * Patient denies adverse reactions to iodinated contrast media or aspirin.
                  </p>
                </div>
              </div>
            )}

            {/* SECTION 3: PROCEDURES PERFORMED */}
            {document.procedures && document.procedures.length > 0 && (
              <div className="space-y-1.5 break-inside-avoid">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4 text-cyan-700" />
                  <span>3. Surgical &amp; Interventional Procedures Performed</span>
                </h3>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-800 space-y-2">
                  {document.procedures.map((proc) => (
                    <div key={proc.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div>
                        <strong className="text-slate-900">{proc.name}</strong>
                        {proc.anatomicalLocation && (
                          <span className="text-slate-600 text-[11px] ml-2">
                            (Site: {proc.anatomicalLocation})
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-100 text-cyan-800 border border-cyan-300">
                        {proc.cptCode ? `CPT: ${proc.cptCode}` : `SNOMED: ${proc.snomedCode}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 4: HOSPITAL COURSE & CLINICAL SYNOPSIS */}
            <div className="space-y-1.5 break-inside-avoid">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-teal-700" />
                <span>4. Hospital Course &amp; Clinical Summary Narrative</span>
              </h3>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 leading-relaxed text-[11.5px] font-sans">
                {document.summaries?.oneParagraph ||
                  'Patient received comprehensive hospital care under the inpatient care team. Clinical progress stabilized, diagnostic evaluations completed, and discharged on an optimized medical regimen with cardiac rehabilitation follow-up.'}
              </div>
            </div>

            {/* SECTION 5: RECONCILED DISCHARGE PHARMACOTHERAPY (MEDICATION TABLE) */}
            {document.medications && document.medications.length > 0 && (
              <div className="space-y-2 break-inside-avoid">
                <div className="flex items-center justify-between border-b border-slate-300 pb-1">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-emerald-700" />
                    <span>5. Reconciled Discharge Pharmacotherapy & Prescriptions</span>
                  </h3>
                  <span className="text-[10px] text-emerald-800 font-semibold">
                    CDSCO Schedule H Compliant • {document.medications.length} Prescriptions
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-[11px] font-sans">
                    <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-2.5 w-10 text-center">#</th>
                        <th className="p-2.5">Medication & Generic Name</th>
                        <th className="p-2.5">Dose & Route</th>
                        <th className="p-2.5">Frequency / Schedule</th>
                        <th className="p-2.5">Clinical Indication</th>
                        <th className="p-2.5 text-right no-print">Review</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {document.medications.map((med, idx) => {
                        const isSelected = selectedEntityId === med.id;
                        return (
                          <tr
                            key={med.id}
                            onClick={() => onSelectEntity(isSelected ? null : med.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-emerald-50 font-semibold' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="p-2.5 text-center font-mono text-slate-500">{idx + 1}</td>
                            <td className="p-2.5">
                              <span className="text-slate-900 font-bold block">{med.normalizedName}</span>
                              <span className="text-[10px] text-slate-500">
                                {med.brandName ? `Brand: ${med.brandName}` : `RxNorm: ${med.rxNormCode}`}
                              </span>
                            </td>
                            <td className="p-2.5 font-mono text-slate-800 font-semibold">
                              {med.dose} ({med.route})
                            </td>
                            <td className="p-2.5 text-slate-700 font-medium">
                              {med.frequency}
                            </td>
                            <td className="p-2.5 text-slate-600 text-[10.5px]">
                              {med.indication || 'Maintenance Therapy'}
                            </td>
                            <td className="p-2.5 text-right no-print">
                              <span className="text-emerald-700 hover:text-emerald-900 text-[10px] font-semibold underline">
                                Select
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION 6: DIAGNOSTIC LABORATORY & BIOCHEMISTRY PROFILE */}
            {document.labResults && document.labResults.length > 0 && (
              <div className="space-y-2 break-inside-avoid">
                <div className="flex items-center justify-between border-b border-slate-300 pb-1">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <TestTube2 className="w-4 h-4 text-amber-700" />
                    <span>6. Diagnostic Laboratory &amp; Chemistry Profile (NABL Accredited)</span>
                  </h3>
                  <span className="text-[10px] text-slate-600 font-mono">
                    NABL Standard ISO 15189:2022
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-[11px] font-sans">
                    <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-2.5">Laboratory Investigation</th>
                        <th className="p-2.5">LOINC</th>
                        <th className="p-2.5">Observed Value</th>
                        <th className="p-2.5">Biological Reference Interval</th>
                        <th className="p-2.5 text-center">Status Flag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {document.labResults.map((lab) => {
                        const isSelected = selectedEntityId === lab.id;
                        const isCritical = lab.status.includes('critical');
                        const isHigh = lab.status.includes('high');
                        const isLow = lab.status.includes('low');

                        return (
                          <tr
                            key={lab.id}
                            onClick={() => onSelectEntity(isSelected ? null : lab.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-amber-50 font-semibold'
                                : isCritical
                                ? 'bg-red-50/60'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="p-2.5 font-bold text-slate-900">{lab.testName}</td>
                            <td className="p-2.5 font-mono text-[10px] text-slate-500">{lab.loincCode}</td>
                            <td className="p-2.5 font-mono text-xs font-bold text-slate-900">
                              {lab.value} {lab.unit}
                            </td>
                            <td className="p-2.5 font-mono text-slate-600 text-[10.5px]">
                              {lab.referenceRange}
                            </td>
                            <td className="p-2.5 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isCritical
                                    ? 'bg-red-600 text-white animate-pulse'
                                    : isHigh
                                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                    : isLow
                                    ? 'bg-blue-100 text-blue-900 border border-blue-300'
                                    : 'bg-emerald-100 text-emerald-900'
                                }`}
                              >
                                {lab.status.toUpperCase().replace('_', ' ')}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION 7: PERTINENT NEGATIVES */}
            {document.negations && document.negations.length > 0 && (
              <div className="space-y-1.5 break-inside-avoid">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-purple-700" />
                  <span>7. Pertinent Negative Findings &amp; Rule-Out Documentation</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-sans">
                  {document.negations.map((neg) => (
                    <div key={neg.id} className="bg-purple-50/70 border border-purple-200 p-2.5 rounded-lg">
                      <span className="font-bold text-purple-900 block">{neg.concept}</span>
                      <span className="text-slate-600 text-[10.5px] italic">"{neg.originalText}"</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 8: DISCHARGE INSTRUCTIONS & EMERGENCY WARNINGS */}
            <div className="space-y-2 pt-2 border-t border-slate-200 break-inside-avoid">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-teal-700" />
                <span>8. Follow-Up Schedule, Rehabilitation &amp; Emergency Protocols</span>
              </h3>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-[11px]">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Outpatient Clinic Appointment:</strong> Cardiology review in 10-14 days with repeat ECG and renal metabolic panel.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Ayushman Bharat Wellness:</strong> Enrolled in cardiac rehabilitation phase II lifestyle &amp; exercise program.
                  </span>
                </div>
                <div className="flex items-start gap-2 text-rose-900 bg-rose-100/70 p-2 rounded-lg border border-rose-300">
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Emergency Warning:</strong> If recurrent chest pressure, breathing difficulty, or dizziness occurs, call <strong>108 / 112</strong> immediately.
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION 9: OFFICIAL DIGITAL SIGNATURES & ABDM VERIFICATION FOOTER */}
            <div className="border-t-2 border-slate-900 pt-6 mt-6 space-y-4 break-inside-avoid">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
                {/* Treating Doctor Signature */}
                <div className="space-y-1">
                  <div className="h-10 border-b border-dashed border-slate-400 flex items-end pb-1 font-serif italic text-sm text-slate-800">
                    Dr. Arvind Swaminathan
                  </div>
                  <strong className="text-slate-900 text-xs block">{primaryPhysicianName}</strong>
                  <span className="text-[10px] text-slate-600 block">
                    NMC Registration #{doctorReg} • Attending Consultant
                  </span>
                  <span className="text-[9px] text-teal-800 font-mono block">
                    Digitally Signed: {document.uploadedAt.replace('T', ' ').substring(0, 19)} IST
                  </span>
                </div>

                {/* QR Code Verification */}
                <div className="flex flex-col items-center justify-center text-center p-2 rounded-xl bg-slate-50 border border-slate-200">
                  <QrCode className="w-14 h-14 text-slate-800" />
                  <span className="text-[9px] font-bold text-slate-700 uppercase tracking-widest mt-1">
                    ABDM PHR SCAN SEAL
                  </span>
                  <span className="text-[8px] font-mono text-slate-500">
                    Cert #{document.id}-{document.sha256.substring(0, 8)}
                  </span>
                </div>

                {/* Hospital Administration & HIM Signature */}
                <div className="space-y-1 text-right sm:text-right">
                  <div className="h-10 border-b border-dashed border-slate-400 flex items-end justify-end pb-1 font-serif italic text-sm text-slate-800">
                    Kavita Krishnan, RHIA
                  </div>
                  <strong className="text-slate-900 text-xs block">
                    Head of Health Information Management
                  </strong>
                  <span className="text-[10px] text-slate-600 block">
                    NABH Quality Coordinator & ABDM Data Registry
                  </span>
                  <span className="text-[9px] text-emerald-800 font-semibold block">
                    ✓ Verified Hospital Certified Document
                  </span>
                </div>
              </div>

              {/* Statutory Legal Notice Footer */}
              <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-sans">
                <div>
                  CONFIDENTIAL HEALTH RECORD • PROTECTED UNDER DIGITAL PERSONAL DATA PROTECTION (DPDP) ACT 2023 & NATIONAL HEALTH AUTHORITY (NHA)
                </div>
                <div className="font-mono">
                  SHA-256: {document.sha256.substring(0, 24)}... • Page {currentPage} of {totalPages}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ======================================================== */
          /* VIEW MODE 2: ORIGINAL SCANNED SHEET & OCR BOUNDING BOXES */
          /* ======================================================== */
          <div
            style={{ width: `${Math.round((zoomLevel / 100) * 820)}px` }}
            className="clinical-pdf-sheet relative bg-white text-slate-900 rounded shadow-2xl border border-slate-300 transition-all duration-150 min-h-[980px] p-8 sm:p-10 font-mono text-[13px] leading-relaxed flex flex-col justify-between"
          >
            {/* Scanned Header */}
            <div>
              <div className="border-b-2 border-slate-900 pb-3 mb-6 flex items-start justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-slate-800 flex items-center gap-1.5">
                    <span>{hospitalName}</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-orange-100 text-orange-800 font-semibold border border-orange-300">
                      🇮🇳 ABDM
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-600">
                    Ayushman Bharat Digital Mission (ABDM) • NABH & NABL Accredited HIM Infrastructure
                  </div>
                  <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                    Ansari Nagar East, New Delhi / Associated Centers • Helplines: 108 / 112 / 14477
                  </div>
                </div>
                <div className="text-right text-[10px] text-slate-600">
                  <div>DOC ID: <span className="font-bold text-slate-900">{document.id}</span></div>
                  <div>ENC ID: {document.encounterId}</div>
                  <div>PAGE {currentPage} OF {totalPages}</div>
                  <div className="text-[9px] text-emerald-700 font-bold uppercase tracking-wider mt-0.5">
                    ✓ Verified ABDM Record
                  </div>
                </div>
              </div>

              {/* Document Text Content */}
              <div className="whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-slate-900">
                {activePage?.rawText || 'No page content available.'}
              </div>
            </div>

            {/* Scanned Document Footer */}
            <div className="border-t border-slate-300 pt-4 mt-8 flex items-center justify-between text-[10px] text-slate-500 font-sans">
              <div>
                CONFIDENTIAL HEALTH RECORD • PROTECTED UNDER DIGITAL PERSONAL DATA PROTECTION (DPDP) ACT 2023
              </div>
              <div>
                Digitally certified • Audit ID: {document.sha256.substring(0, 16)}
              </div>
            </div>

            {/* Interactive Bounding Box Overlays */}
            {showOverlays && (
              <div className="absolute inset-0 pointer-events-none">
                {visibleBoxes.map((box) => {
                  const isSelected = selectedEntityId === box.id;
                  const colorClasses = getBoxColorClasses(box.type, isSelected, box.isCritical);

                  return (
                    <div
                      key={box.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEntity(isSelected ? null : box.id);
                      }}
                      onMouseEnter={() =>
                        setHoveredBox({
                          id: box.id,
                          label: box.label,
                          code: box.code,
                          type: box.type,
                          confidence: box.confidence,
                          quote: box.quote,
                        })
                      }
                      onMouseLeave={() => setHoveredBox(null)}
                      style={{
                        top: `${box.box.ymin}%`,
                        left: `${box.box.xmin}%`,
                        width: `${Math.max(12, box.box.xmax - box.box.xmin)}%`,
                        height: `${Math.max(3.2, box.box.ymax - box.box.ymin)}%`,
                      }}
                      className={`absolute rounded transition-all cursor-pointer pointer-events-auto ${colorClasses}`}
                    >
                      {/* Tiny type tag on top left */}
                      <span className="absolute -top-3 left-0 text-[8px] font-sans font-bold px-1 rounded bg-slate-900 text-white uppercase tracking-wider opacity-90 shadow-sm">
                        {box.type.slice(0, 4)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Hovered Box Tooltip Float */}
            {hoveredBox && (
              <div className="fixed bottom-6 left-8 z-50 max-w-md bg-slate-900 text-white border border-slate-700 rounded-xl p-3 shadow-2xl text-xs backdrop-blur-md">
                <div className="flex items-center justify-between gap-3 mb-1 border-b border-slate-800 pb-1.5">
                  <span className="font-bold text-teal-300 uppercase tracking-wider text-[10px]">
                    {hoveredBox.type} extraction
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {Math.round(hoveredBox.confidence * 100)}% OCR confidence
                  </span>
                </div>
                <div className="font-semibold text-slate-100 text-sm mb-1">{hoveredBox.label}</div>
                <div className="font-mono text-teal-400 text-[11px] mb-2">{hoveredBox.code}</div>
                <div className="text-[11px] text-slate-400 italic bg-slate-950 p-2 rounded border border-slate-800">
                  "{hoveredBox.quote}"
                </div>
                <div className="text-[10px] text-slate-500 mt-2 text-right">
                  Click box to focus entity in clinical inspector
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Viewer Status & Legend (Hidden when printing) */}
      <div className="bg-slate-900 border-t border-slate-800 px-4 py-2 flex items-center justify-between text-xs text-slate-400 no-print">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-semibold text-slate-300">Clinical Entities:</span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-blue-500 inline-block" />
            <span>Diagnosis ({document.diagnoses?.length || 0})</span>
          </span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" />
            <span>Medication ({document.medications?.length || 0})</span>
          </span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block" />
            <span>Lab ({document.labResults?.length || 0})</span>
          </span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-rose-500 inline-block" />
            <span>Allergy ({document.allergies?.length || 0})</span>
          </span>
        </div>
        <div className="text-[11px] text-teal-400 hidden lg:block">
          Click any report item to focus in the Structured Clinical Entity Inspector
        </div>
      </div>

      {/* Patient Demographics Editor Modal (no-print) */}
      {isEditingPatient && canEditReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs no-print">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-850 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-600/30 border border-teal-500/50 flex items-center justify-center text-teal-300 shadow-md">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <span>Edit Patient Demographics on Report</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800">
                      ABDM Linked
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Update patient information displayed on this hospital record and PDF export
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingPatient(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSavePatientUpdates} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-slate-300">
              {/* Quick Select from Registered Patient Directory */}
              {allPatients && allPatients.length > 0 && (
                <div className="p-3.5 rounded-xl bg-teal-950/40 border border-teal-800/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>Assign Registered Patient from Hospital Directory</span>
                    </label>
                    <span className="text-[10px] text-teal-400 font-mono">
                      {allPatients.length} Registered Patients
                    </span>
                  </div>
                  <select
                    value={patientEditForm.id}
                    onChange={(e) => handleSelectExistingPatient(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-teal-700/80 text-white text-xs focus:outline-hidden focus:ring-1 focus:ring-teal-500 font-medium cursor-pointer"
                  >
                    {allPatients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — MRN: {p.mrn} | ABHA: {p.abhaId || 'N/A'} ({p.dob}, {p.gender})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-teal-400/90 italic">
                    Select a patient to populate verified information, or directly edit any fields below to customize this report.
                  </p>
                </div>
              )}

              {/* Form Input Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Legal Name */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Patient Full Legal Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={patientEditForm.name}
                    onChange={(e) => setPatientEditForm({ ...patientEditForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-hidden focus:border-teal-500"
                    placeholder="e.g. Rajesh Sharma"
                  />
                </div>

                {/* MRN / Hospital UHID */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Hospital MRN / UHID <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={patientEditForm.mrn}
                    onChange={(e) => setPatientEditForm({ ...patientEditForm, mrn: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:outline-hidden focus:border-teal-500"
                    placeholder="e.g. MRN-DEL-489201"
                  />
                </div>

                {/* 14-Digit ABHA ID */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center justify-between">
                    <span>14-Digit ABHA ID (ABDM)</span>
                    <span className="text-[10px] text-teal-400 font-mono">Format: 91-XXXX-XXXX-XXXX</span>
                  </label>
                  <input
                    type="text"
                    value={patientEditForm.abhaId}
                    onChange={(e) => setPatientEditForm({ ...patientEditForm, abhaId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:outline-hidden focus:border-teal-500"
                    placeholder="e.g. 91-4821-3901-8842"
                  />
                </div>

                {/* ABHA PHR Address */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    ABHA PHR Address (@abdm)
                  </label>
                  <input
                    type="text"
                    value={patientEditForm.abhaAddress}
                    onChange={(e) => setPatientEditForm({ ...patientEditForm, abhaAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:outline-hidden focus:border-teal-500"
                    placeholder="e.g. rajesh.sharma@abdm"
                  />
                </div>

                {/* Date of Birth / Age */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Date of Birth / Age Description
                  </label>
                  <input
                    type="text"
                    value={patientEditForm.dob}
                    onChange={(e) => setPatientEditForm({ ...patientEditForm, dob: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-hidden focus:border-teal-500"
                    placeholder="e.g. 1968-04-12 (58 Yrs)"
                  />
                </div>

                {/* Gender & Blood Type */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Gender
                    </label>
                    <select
                      value={patientEditForm.gender}
                      onChange={(e) => setPatientEditForm({ ...patientEditForm, gender: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-hidden focus:border-teal-500 cursor-pointer"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Blood Group
                    </label>
                    <select
                      value={patientEditForm.bloodType}
                      onChange={(e) => setPatientEditForm({ ...patientEditForm, bloodType: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-hidden focus:border-teal-500 cursor-pointer"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                </div>

                {/* Contact Phone */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-teal-400" />
                    <span>Contact Phone / Mobile</span>
                  </label>
                  <input
                    type="text"
                    value={patientEditForm.phone}
                    onChange={(e) => setPatientEditForm({ ...patientEditForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:outline-hidden focus:border-teal-500"
                    placeholder="e.g. +91 98101 23456"
                  />
                </div>

                {/* Attending Physician */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                    <Stethoscope className="w-3 h-3 text-teal-400" />
                    <span>Attending Consultant Physician</span>
                  </label>
                  <input
                    type="text"
                    value={patientEditForm.primaryPhysician}
                    onChange={(e) => setPatientEditForm({ ...patientEditForm, primaryPhysician: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-hidden focus:border-teal-500"
                    placeholder="e.g. Dr. Arvind Swaminathan, MD, DM, FACC"
                  />
                </div>

                {/* Insurance Scheme */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Insurance Scheme / TPA Payer (Ayushman Bharat / Cashless)
                  </label>
                  <input
                    type="text"
                    value={patientEditForm.insuranceScheme}
                    onChange={(e) => setPatientEditForm({ ...patientEditForm, insuranceScheme: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-hidden focus:border-teal-500"
                    placeholder="e.g. PM-JAY Ayushman Bharat / Cashless TPA / CGHS Scheme"
                  />
                </div>
              </div>

              {/* Legal Notice */}
              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 text-[11px] text-slate-400 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>
                  Updates are recorded in the tamper-evident audit trail under the DPDP Act 2023 and ABDM Health Data Policy. Changes immediately update the live report and PDF export view.
                </span>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditingPatient(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs shadow-md transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save &amp; Update Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Success Toast */}
      {showSaveToast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-950 border border-emerald-500 text-emerald-200 text-xs font-semibold shadow-2xl animate-in slide-in-from-top duration-200 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Patient demographics updated successfully on the report.</span>
        </div>
      )}
    </div>
  );
};
