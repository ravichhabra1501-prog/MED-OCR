import React, { useState } from 'react';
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
} from 'lucide-react';
import { BoundingBox, MedicalDocument, UserRole } from '../types/clinical';

interface DocumentViewerProps {
  document: MedicalDocument;
  selectedEntityId: string | null;
  onSelectEntity: (entityId: string | null) => void;
  userRole: UserRole;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  document,
  selectedEntityId,
  onSelectEntity,
  userRole,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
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

  const totalPages = document.pages.length || 1;
  const activePage = document.pages.find((p) => p.pageNumber === currentPage) || document.pages[0];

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

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800 select-none overflow-hidden">
      {/* Top Toolbar */}
      <div className="bg-slate-800/90 border-b border-slate-700/80 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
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

        {/* View Controls */}
        <div className="flex items-center gap-2">
          {/* Overlays toggle */}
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
            <span>OCR Bounding Boxes ({visibleBoxes.length})</span>
          </button>

          {/* Filter dropdown */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-700 text-slate-200 border border-slate-600 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">All Entity Overlays</option>
            <option value="diagnosis">Diagnoses (ICD-10)</option>
            <option value="medication">Medications (RxNorm)</option>
            <option value="lab">Lab Results (LOINC)</option>
            <option value="allergy">Allergies & Warnings</option>
            <option value="procedure">Procedures</option>
            <option value="negation">Pertinent Negatives</option>
          </select>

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

          {/* Page Pagination */}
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
        </div>
      </div>

      {/* OCR & AI Metadata Status Ribbon */}
      <div className="bg-slate-950 px-4 py-1.5 border-b border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300">OCR Engine:</span>
            <span className="font-mono text-teal-400">{document.modelVersions?.ocr || 'DocAI-3.4'}</span>
            <span className="text-slate-500">({Math.round(document.ocrConfidence * 100)}% conf)</span>
          </div>
          <span className="text-slate-600">•</span>
          <div className="flex items-center gap-1">
            <span className="text-slate-300">Clinical NLP:</span>
            <span className="font-mono text-cyan-400">{document.modelVersions?.ner || 'Gemini-3.8-Flash'}</span>
          </div>
          <span className="text-slate-600">•</span>
          <div className="flex items-center gap-1">
            <span className="text-slate-300">Classification:</span>
            <span className="capitalize text-teal-300">{document.documentType.replace('_', ' ')}</span>
            <span className="text-slate-500">({Math.round(document.classificationConfidence * 100)}%)</span>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-slate-400">
          <span>SHA-256: <code className="font-mono text-[10px] text-slate-500">{document.sha256.substring(0, 12)}...</code></span>
          <span>Encrypted (AES-256)</span>
        </div>
      </div>

      {/* Main Document Canvas Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 bg-slate-950 flex justify-center items-start">
        {/* Realistic Hospital Scanned Sheet */}
        <div
          style={{ width: `${Math.round((zoomLevel / 100) * 820)}px` }}
          className="relative bg-white text-slate-900 rounded shadow-2xl border border-slate-300 transition-all duration-150 min-h-[980px] p-8 sm:p-10 font-mono text-[13px] leading-relaxed flex flex-col justify-between"
        >
          {/* Institutional Hospital Header & Watermark */}
          <div>
            <div className="border-b-2 border-slate-900 pb-3 mb-6 flex items-start justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-800">
                  METROPOLITAN HEALTH SYSTEM & UNIVERSITY MEDICAL CENTER
                </div>
                <div className="text-[10px] text-slate-600">
                  Division of Health Informatics & Verified Clinical Records • Accredited HIM Facility
                </div>
                <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                  1200 Health Sciences Boulevard, Medical Center Pavilion
                </div>
              </div>
              <div className="text-right text-[10px] text-slate-600">
                <div>DOC ID: <span className="font-bold text-slate-900">{document.id}</span></div>
                <div>ENC ID: {document.encounterId}</div>
                <div>PAGE {currentPage} OF {totalPages}</div>
                <div className="text-[9px] text-emerald-700 font-bold uppercase tracking-wider mt-0.5">
                  ✓ Verified Electronic Medical Record
                </div>
              </div>
            </div>

            {/* Document Text Content */}
            <div className="whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-slate-900">
              {activePage?.rawText || 'No page content available.'}
            </div>
          </div>

          {/* Institutional Document Footer */}
          <div className="border-t border-slate-300 pt-4 mt-8 flex items-center justify-between text-[10px] text-slate-500 font-sans">
            <div>
              CONFIDENTIAL & PRIVILEGED HEALTH INFORMATION • PROTECTED UNDER HIPAA PRIVACY RULE 45 CFR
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
      </div>

      {/* Bottom Viewer Status & Legend */}
      <div className="bg-slate-900 border-t border-slate-800 px-4 py-2 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-semibold text-slate-300">Overlay Legend:</span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-blue-500/80 inline-block" />
            <span>Diagnosis</span>
          </span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-emerald-500/80 inline-block" />
            <span>Medication</span>
          </span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-amber-500/80 inline-block" />
            <span>Lab Value</span>
          </span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-rose-500/80 inline-block" />
            <span>Allergy</span>
          </span>
          <span className="flex items-center gap-1 text-[11px]">
            <span className="w-2.5 h-2.5 rounded bg-purple-500/80 inline-block" />
            <span>Pertinent Negative</span>
          </span>
        </div>
        <div className="text-[11px] text-slate-400 hidden lg:block">
          Click any highlight or inspector card for bi-directional provenance tracing
        </div>
      </div>
    </div>
  );
};
