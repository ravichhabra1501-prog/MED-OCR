import React, { useState } from 'react';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ChevronRight,
  Shield,
  Upload,
  Search,
  Activity,
  User,
  Building,
  HeartPulse,
  ArrowLeft,
  Stethoscope,
} from 'lucide-react';
import {
  AuditEvent,
  Citation,
  MedicalDocument,
  Patient,
  UserProfile,
} from './types/clinical';
import {
  MOCK_AUDIT_LOGS,
  MOCK_DOCUMENTS,
  MOCK_PATIENTS,
  MOCK_USERS,
} from './data/mockClinicalData';
import { Header } from './components/Header';
import { DocumentViewer } from './components/DocumentViewer';
import { EntityInspector } from './components/EntityInspector';
import { SummaryPanel } from './components/SummaryPanel';
import { LabTrendsModal } from './components/LabTrendsModal';
import { SemanticSearchModal } from './components/SemanticSearchModal';
import { ReviewQueueModal } from './components/ReviewQueueModal';
import { UploadModal } from './components/UploadModal';
import { AuditLogModal } from './components/AuditLogModal';
import { ComplianceModal } from './components/ComplianceModal';
import { BreakGlassModal } from './components/BreakGlassModal';
import { CitizenPortal } from './components/CitizenPortal';
import { DoctorPortal } from './components/DoctorPortal';
import { LoginModal } from './components/LoginModal';
import { StandaloneLoginPage } from './components/StandaloneLoginPage';

export default function App() {
  // Standalone Login State: starts on the standalone login page
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Login & Portal Mode: 'citizen' | 'doctor' | 'analyzer'
  const [portalMode, setPortalMode] = useState<'citizen' | 'doctor' | 'analyzer'>('citizen');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  const [currentUser, setCurrentUser] = useState<UserProfile>(
    MOCK_USERS.find((u) => u.role === 'PATIENT') || MOCK_USERS[8]
  );
  const [currentPatient, setCurrentPatient] = useState<Patient>(MOCK_PATIENTS[0]);
  const [allPatients, setAllPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [documents, setDocuments] = useState<MedicalDocument[]>(MOCK_DOCUMENTS);
  const [activeDocId, setActiveDocId] = useState<string>('DOC-88211');
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);

  // Modals state
  const [isBreakGlassActive, setIsBreakGlassActive] = useState<boolean>(false);
  const [isBreakGlassModalOpen, setIsBreakGlassModalOpen] = useState<boolean>(false);
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isLabTrendsOpen, setIsLabTrendsOpen] = useState<boolean>(false);
  const [isReviewQueueOpen, setIsReviewQueueOpen] = useState<boolean>(false);
  const [isAuditLogOpen, setIsAuditLogOpen] = useState<boolean>(false);
  const [isComplianceOpen, setIsComplianceOpen] = useState<boolean>(false);

  // Tamper-evident Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(MOCK_AUDIT_LOGS);

  // Longitudinal Doctor Notes per Patient (persists across document views)
  const [patientLongitudinalNotes, setPatientLongitudinalNotes] = useState<Record<string, string>>({
    'P-102945': `[Longitudinal Clinical Progress Narrative - Dr. Evelyn Reed, MD]
Active Patient: Robert Kowalski (MRN: MRN-88219) • Room 402B Cardiology Inpatient
Primary Pathology: Acute Inferior Wall STEMI s/p emergent Drug-Eluting Stent (DES) to RCA.

[Clinical Trajectory & Inpatient Progress]
Post-percutaneous coronary intervention (PCI) day 3. Hemodynamically stable, pain-free without recurrent angina or dyspnea on exertion. Troponin-I has peaked at 18.4 ng/mL and is down-trending as expected (currently 4.2 ng/mL). Left ventricular systolic function preserved with LVEF 52% on bedside transthoracic echocardiogram.

[Cross-Document Reconciliation & Discharge Regimen]
1. Dual Antiplatelet Therapy (DAPT): Aspirin 81mg PO daily + Ticagrelor 90mg PO BID for a mandatory 12-month duration.
2. Lipid optimization: High-intensity Atorvastatin 80mg QHS.
3. Neurohormonal blockade: Metoprolol Tartrate 25mg PO BID, Lisinopril 5mg PO daily.
4. Referral to Cardiac Rehabilitation Phase II outpatient program.
5. Inpatient discharge approved for tomorrow morning pending final telemetry check.`,
    'P-203811': `[Longitudinal Clinical Progress Narrative - Dr. Marcus Brody, MD]
Active Patient: Eleanor Vance (MRN: MRN-99104)
Primary Pathology: Chronic Obstructive Pulmonary Disease (COPD) with infectious acute exacerbation.

[Clinical Trajectory]
Completed 5-day course of oral Azithromycin and Prednisone taper. Wheezing significantly improved with clear lung bases bilaterally. Resting SpO2 is 94% on room air. Inhaler adherence technique reviewed with patient.`,
    'P-304922': `[Longitudinal Clinical Progress Narrative - Dr. Aris Thorne, MD]
Active Patient: Marcus Brody (MRN: MRN-77341)
Primary Pathology: Poorly controlled Type 2 Diabetes Mellitus with early distal sensory neuropathy.

[Longitudinal Management Plan]
HbA1c elevated at 9.2%. Discontinued sulfonylurea; initiated GLP-1 receptor agonist (Semaglutide 0.5mg weekly SQ) for combined glycemic control and cardiorenal risk reduction. Referred to diabetic nutrition and ophthalmology retinal screening.`
  });

  const handleSaveDoctorNotes = (patientId: string, notes: string) => {
    setPatientLongitudinalNotes((prev) => ({
      ...prev,
      [patientId]: notes,
    }));
    logAuditEvent(
      'ENTITY_EXTRACTION',
      `Updated longitudinal clinical notes for ${currentPatient.name} (${currentPatient.mrn}). Length: ${notes.length} chars.`,
      activeDocId
    );
  };

  // Active document object
  const activeDocument =
    documents.find((d) => d.id === activeDocId) ||
    documents.find((d) => d.patientId === currentPatient.id) ||
    documents[0];

  // Documents belonging to active patient (or all if break-glass active)
  const patientDocuments = isBreakGlassActive
    ? documents
    : documents.filter((d) => d.patientId === currentPatient.id);

  // Collect all review tasks across active documents
  const allReviewTasks = documents.flatMap((d) => d.reviewTasks || []);
  const pendingReviewCount = allReviewTasks.filter((t) => t.status === 'pending').length;

  const logAuditEvent = (
    action: AuditEvent['action'],
    details: string,
    targetDocId?: string,
    isBreakGlass?: boolean
  ) => {
    const newLog: AuditEvent = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action,
      documentId: targetDocId || activeDocument.id,
      patientId: currentPatient.id,
      details,
      clientIp: '10.240.12.84',
      isBreakGlass: isBreakGlass ?? isBreakGlassActive,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const handleSelectUser = (user: UserProfile) => {
    setCurrentUser(user);
    if (user.role === 'PATIENT') {
      setPortalMode('citizen');
    } else {
      setPortalMode('doctor');
    }
    logAuditEvent('ROLE_SWITCH', `Switched active institutional role to ${user.role} (${user.title}).`);
  };

  const handleSelectPatient = (patient: Patient) => {
    setCurrentPatient(patient);
    const patDoc = documents.find((d) => d.patientId === patient.id);
    if (patDoc) {
      setActiveDocId(patDoc.id);
    }
    logAuditEvent('DOCUMENT_VIEW', `Accessed patient chart for ${patient.name} (${patient.mrn}).`);
  };

  const handleLoginAsCitizen = (patient: Patient, userProfile: UserProfile) => {
    setCurrentPatient(patient);
    setCurrentUser(userProfile);
    setPortalMode('citizen');
    setIsAuthenticated(true);
    logAuditEvent('ROLE_SWITCH', `Citizen logged in: ${patient.name} (${patient.mrn}). View personal health records.`);
  };

  const handleLoginAsDoctor = (doctorUser: UserProfile) => {
    setCurrentUser(doctorUser);
    setPortalMode('doctor');
    setIsAuthenticated(true);
    logAuditEvent('ROLE_SWITCH', `Doctor logged in: ${doctorUser.name} (${doctorUser.title}). Active clinical workstation session.`);
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    logAuditEvent('ROLE_SWITCH', `User signed out: ${currentUser.name}. Returned to standalone login page.`);
  };

  const handleDocumentCreated = (newDoc: MedicalDocument) => {
    setDocuments((prev) => [newDoc, ...prev]);
    setActiveDocId(newDoc.id);
    setPortalMode('analyzer');
    logAuditEvent(
      'DOCUMENT_UPLOAD',
      `Ingested and classified ${newDoc.title} [Type: ${newDoc.documentType}]. Extracted ${newDoc.diagnoses.length} diagnoses, ${newDoc.medications.length} meds, ${newDoc.labResults.length} labs.`,
      newDoc.id
    );
  };

  const handleApproveEntity = (entityType: string, entityId: string) => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== activeDocument.id) return doc;
        return {
          ...doc,
          medications: doc.medications.map((m) => (m.id === entityId ? { ...m, reviewStatus: 'approved' } : m)),
          labResults: doc.labResults.map((l) => (l.id === entityId ? { ...l, reviewStatus: 'approved' } : l)),
          reviewTasks: doc.reviewTasks.map((t) => (t.entityId === entityId ? { ...t, status: 'approved' } : t)),
        };
      })
    );
    logAuditEvent(
      'HUMAN_REVIEW_APPROVE',
      `Clinician approved ${entityType} ${entityId} for clinical record synchronization.`,
      activeDocument.id
    );
  };

  const handleModifyEntity = (entityType: string, entityId: string, updatedData: any) => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== activeDocument.id) return doc;
        return {
          ...doc,
          medications: doc.medications.map((m) =>
            m.id === entityId ? { ...m, ...updatedData, reviewStatus: 'modified' } : m
          ),
          reviewTasks: doc.reviewTasks.map((t) =>
            t.entityId === entityId ? { ...t, status: 'modified' } : t
          ),
        };
      })
    );
    logAuditEvent(
      'HUMAN_REVIEW_MODIFY',
      `Modified ${entityType} ${entityId}. Updated normalized field values.`,
      activeDocument.id
    );
  };

  const handleApproveReviewTask = (taskId: string, reason: string) => {
    setDocuments((prev) =>
      prev.map((doc) => ({
        ...doc,
        reviewTasks: doc.reviewTasks.map((t) => (t.id === taskId ? { ...t, status: 'approved' } : t)),
        medications: doc.medications.map((m) =>
          doc.reviewTasks.find((t) => t.id === taskId && t.entityId === m.id)
            ? { ...m, reviewStatus: 'approved' }
            : m
        ),
      }))
    );
    logAuditEvent('HUMAN_REVIEW_APPROVE', `Review task ${taskId} approved. Reason: ${reason}`);
  };

  const handleModifyReviewTask = (taskId: string, updatedVal: string, reason: string) => {
    setDocuments((prev) =>
      prev.map((doc) => ({
        ...doc,
        reviewTasks: doc.reviewTasks.map((t) =>
          t.id === taskId ? { ...t, proposedCorrection: updatedVal, status: 'modified' } : t
        ),
        medications: doc.medications.map((m) =>
          doc.reviewTasks.find((t) => t.id === taskId && t.entityId === m.id)
            ? { ...m, dose: updatedVal, reviewStatus: 'modified' }
            : m
        ),
      }))
    );
    logAuditEvent('HUMAN_REVIEW_MODIFY', `Review task ${taskId} modified to "${updatedVal}". Reason: ${reason}`);
  };

  const handleRejectReviewTask = (taskId: string, reason: string) => {
    setDocuments((prev) =>
      prev.map((doc) => ({
        ...doc,
        reviewTasks: doc.reviewTasks.map((t) => (t.id === taskId ? { ...t, status: 'rejected' } : t)),
      }))
    );
    logAuditEvent('HUMAN_REVIEW_REJECT', `Review task ${taskId} rejected. Reason: ${reason}`);
  };

  const handleCitationClick = (citation: Citation) => {
    setActiveDocId(citation.documentId);
    setPortalMode('analyzer');
    const matchingDiag = activeDocument.diagnoses.find((d) => d.source.exactQuote === citation.quote);
    if (matchingDiag) {
      setSelectedEntityId(matchingDiag.id);
    } else {
      setSelectedEntityId(null);
    }
  };

  const handleToggleBreakGlass = () => {
    if (isBreakGlassActive) {
      setIsBreakGlassActive(false);
      logAuditEvent('BREAK_GLASS_ACCESS', 'Emergency break-glass elevation deactivated.', undefined, false);
    } else {
      setIsBreakGlassModalOpen(true);
    }
  };

  const handleConfirmBreakGlass = (reason: string) => {
    setIsBreakGlassActive(true);
    setIsBreakGlassModalOpen(false);
    logAuditEvent(
      'BREAK_GLASS_ACCESS',
      `EMERGENCY BREAK-GLASS ACTIVATED. Rationale: ${reason}`,
      undefined,
      true
    );
  };

  if (!isAuthenticated) {
    return (
      <StandaloneLoginPage
        onLoginAsCitizen={handleLoginAsCitizen}
        onLoginAsDoctor={handleLoginAsDoctor}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-950">
      {/* Institutional App Header */}
      <Header
        currentUser={currentUser}
        onSelectUser={handleSelectUser}
        currentPatient={currentPatient}
        onSelectPatient={handleSelectPatient}
        allPatients={allPatients}
        isBreakGlassActive={isBreakGlassActive}
        onToggleBreakGlass={handleToggleBreakGlass}
        pendingReviewCount={pendingReviewCount}
        portalMode={portalMode}
        onSwitchPortalMode={(mode) => setPortalMode(mode)}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onSignOut={handleSignOut}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenLabTrends={() => setIsLabTrendsOpen(true)}
        onOpenReviewQueue={() => setIsReviewQueueOpen(true)}
        onOpenAuditLog={() => setIsAuditLogOpen(true)}
        onOpenCompliance={() => setIsComplianceOpen(true)}
      />

      {/* VIEW 1: CITIZEN / PATIENT PORTAL */}
      {portalMode === 'citizen' && (
        <CitizenPortal
          patient={currentPatient}
          documents={patientDocuments}
          onOpenDocument={(docId) => {
            setActiveDocId(docId);
            setPortalMode('analyzer');
          }}
          onOpenSearch={() => setIsSearchOpen(true)}
        />
      )}

      {/* VIEW 2: DOCTOR CLINICAL WORKSTATION */}
      {portalMode === 'doctor' && (
        <DoctorPortal
          doctorUser={currentUser}
          allPatients={allPatients}
          onSelectPatient={handleSelectPatient}
          onOpenDocumentAnalyzer={(patId, docId) => {
            const pat = allPatients.find((p) => p.id === patId);
            if (pat) handleSelectPatient(pat);
            if (docId) setActiveDocId(docId);
            setPortalMode('analyzer');
          }}
          onOpenLabTrends={() => setIsLabTrendsOpen(true)}
          onOpenAuditLog={() => setIsAuditLogOpen(true)}
        />
      )}

      {/* VIEW 3: FULL DOCUMENT ANALYZER (OCR SPLIT-SCREEN & NLP INSPECTOR) */}
      {portalMode === 'analyzer' && (
        <div className="flex-1 flex flex-col">
          {/* Back to Portal Bar */}
          <div className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPortalMode(currentUser.role === 'PATIENT' ? 'citizen' : 'doctor')}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to {currentUser.role === 'PATIENT' ? 'Citizen Portal' : 'Doctor Workstation'}</span>
              </button>
              <span className="text-slate-500">|</span>
              <span className="text-slate-300 font-medium">
                Clinical Split-Screen Document Analyzer & Coordinate Heatmap
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-teal-400 text-[11px] bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                Patient: {currentPatient.name} ({currentPatient.mrn})
              </span>
            </div>
          </div>

          {/* Document Selector Navigation Sub-Bar */}
          <div className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                Patient Documents:
              </span>
              <div className="flex items-center gap-2">
                {patientDocuments.map((doc) => {
                  const isActive = doc.id === activeDocument.id;
                  const hasPendingReview = doc.reviewTasks?.some((t) => t.status === 'pending');

                  return (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setActiveDocId(doc.id);
                        setSelectedEntityId(null);
                        logAuditEvent('DOCUMENT_VIEW', `Switched active document to ${doc.id} (${doc.title}).`, doc.id);
                      }}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border ${
                        isActive
                          ? 'bg-teal-950 text-teal-200 border-teal-500 shadow-md shadow-teal-950'
                          : 'bg-slate-850 hover:bg-slate-800 text-slate-300 border-slate-700/80'
                      }`}
                    >
                      <FileText className={`w-3.5 h-3.5 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                      <span className="font-semibold">{doc.title.split('-')[0].trim()}</span>
                      <span className="text-[10px] font-mono opacity-70">[{doc.id}]</span>
                      {hasPendingReview && (
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title="Requires clinician review" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Document Status Pills */}
            <div className="hidden md:flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[11px]">
                {activeDocument.department}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${
                  activeDocument.processingStatus === 'review_required'
                    ? 'bg-amber-950 text-amber-400 border border-amber-800'
                    : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                }`}
              >
                Status: {activeDocument.processingStatus.replace('_', ' ')}
              </span>
              <span className="text-slate-500 font-mono text-[11px]">
                Enc: {activeDocument.encounterId}
              </span>
            </div>
          </div>

          {/* Main Split-Screen Clinical Workspace */}
          <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
            {/* Left: Interactive Document & OCR Bounding Box Viewer (7 cols) */}
            <div className="lg:col-span-7 h-[680px] lg:h-auto border-b lg:border-b-0">
              <DocumentViewer
                document={activeDocument}
                selectedEntityId={selectedEntityId}
                onSelectEntity={(id) => setSelectedEntityId(id)}
                userRole={currentUser.role}
              />
            </div>

            {/* Right: Structured Clinical Entity Inspector (5 cols) */}
            <div className="lg:col-span-5 h-[680px] lg:h-auto">
              <EntityInspector
                document={activeDocument}
                selectedEntityId={selectedEntityId}
                onSelectEntity={(id) => setSelectedEntityId(id)}
                onApproveEntity={handleApproveEntity}
                onModifyEntity={handleModifyEntity}
                userRole={currentUser.role}
                patient={currentPatient}
                longitudinalNotes={patientLongitudinalNotes[currentPatient.id] || ''}
                onSaveLongitudinalNotes={(notes) => handleSaveDoctorNotes(currentPatient.id, notes)}
                doctorName={currentUser.name}
              />
            </div>
          </main>

          {/* Bottom: Grounded Role-Tailored Summaries & Citations */}
          <SummaryPanel
            document={activeDocument}
            userRole={currentUser.role}
            onCitationClick={handleCitationClick}
          />
        </div>
      )}

      {/* Login Authentication Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginAsCitizen={handleLoginAsCitizen}
        onLoginAsDoctor={handleLoginAsDoctor}
      />

      {/* Other Clinical Modals */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        patient={currentPatient}
        currentUser={currentUser}
        onDocumentCreated={handleDocumentCreated}
      />

      <SemanticSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        patient={currentPatient}
        documents={patientDocuments}
        onNavigateToCitation={(docId, page) => {
          setActiveDocId(docId);
          setPortalMode('analyzer');
          logAuditEvent('SEMANTIC_SEARCH', `Navigated to citation in ${docId} page ${page}.`, docId);
        }}
      />

      <LabTrendsModal
        isOpen={isLabTrendsOpen}
        onClose={() => setIsLabTrendsOpen(false)}
        patient={currentPatient}
      />

      <ReviewQueueModal
        isOpen={isReviewQueueOpen}
        onClose={() => setIsReviewQueueOpen(false)}
        tasks={allReviewTasks}
        onApproveTask={handleApproveReviewTask}
        onModifyTask={handleModifyReviewTask}
        onRejectTask={handleRejectReviewTask}
        userRole={currentUser.role}
      />

      <AuditLogModal
        isOpen={isAuditLogOpen}
        onClose={() => setIsAuditLogOpen(false)}
        logs={auditLogs}
      />

      <ComplianceModal
        isOpen={isComplianceOpen}
        onClose={() => setIsComplianceOpen(false)}
      />

      <BreakGlassModal
        isOpen={isBreakGlassModalOpen}
        onClose={() => setIsBreakGlassModalOpen(false)}
        currentUser={currentUser}
        patient={currentPatient}
        onConfirmBreakGlass={handleConfirmBreakGlass}
      />
    </div>
  );
}
