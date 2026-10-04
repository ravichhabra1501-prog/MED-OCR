import React, { useState } from 'react';
import {
  X,
  Search,
  Sparkles,
  ExternalLink,
  AlertTriangle,
  FileText,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { MedicalDocument, Patient, SemanticSearchResult } from '../types/clinical';

interface SemanticSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  documents: MedicalDocument[];
  onNavigateToCitation: (docId: string, page: number) => void;
}

const PRESET_QUERIES = [
  'Find documents mentioning penicillin allergy or contraindications.',
  'Show all HbA1c results and glycemic status from the record.',
  'Which medications were prescribed after hospital discharge?',
  'Summarize the patient’s cardiac catheterization & stent details.',
  'List all pertinent negative clinical findings at discharge.',
];

export const SemanticSearchModal: React.FC<SemanticSearchModalProps> = ({
  isOpen,
  onClose,
  patient,
  documents,
  onNavigateToCitation,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<SemanticSearchResult | null>(null);

  if (!isOpen) return null;

  const handleSearch = async (targetQuery?: string) => {
    const q = targetQuery || query;
    if (!q.trim()) return;

    setLoading(true);
    setQuery(q);

    try {
      const response = await fetch('/api/semantic-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          patientId: patient.id,
          documentsContext: documents.map((d) => ({
            id: d.id,
            title: d.title,
            documentType: d.documentType,
            pages: d.pages,
          })),
        }),
      });

      const data = await response.json();
      if (data.result) {
        setSearchResult(data.result);
      }
    } catch (err) {
      console.error('Semantic search error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-600/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Semantic Clinical Search & Grounded Q&A (RAG)</span>
                <span className="font-mono text-teal-400 text-xs px-2 py-0.5 rounded bg-teal-950 border border-teal-800">
                  Patient {patient.id}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Patient-grounded retrieval • No general hallucination • Exact quote provenance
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
          {/* Query Input Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Ask any clinical question (e.g. 'Show penicillin allergy', 'List discharge meds')..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full bg-slate-950 text-slate-100 text-sm rounded-xl pl-10 pr-24 py-3 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent placeholder-slate-500"
            />
            <button
              onClick={() => handleSearch()}
              disabled={loading || !query.trim()}
              className="absolute right-2 top-2 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <span>Retrieve</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>

          {/* Quick Preset Queries */}
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Preset Clinical Inquiries
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_QUERIES.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSearch(preset)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700/80 transition-colors text-left"
                >
                  "{preset}"
                </button>
              ))}
            </div>
          </div>

          {/* Search Results Display */}
          {searchResult && (
            <div className="space-y-4 animate-fadeIn">
              {/* Answer Card */}
              <div className="p-4 rounded-xl bg-slate-800/90 border border-teal-500/40 shadow-lg text-xs leading-relaxed">
                <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-teal-400" />
                    <span className="font-bold text-slate-100 text-sm">Grounded Clinical Synthesis</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {Math.round(searchResult.confidence * 100)}% RAG Confidence
                    </span>
                    {searchResult.requiresClinicianReview && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-400" />
                        <span>Clinician Review Required</span>
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-slate-200 text-sm leading-relaxed mb-3">
                  {searchResult.answer}
                </p>

                {/* Uncertainties (if any) */}
                {searchResult.uncertainties && searchResult.uncertainties.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-800/50 text-amber-300 text-[11px] mb-2 flex items-start gap-2">
                    <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <div>
                      <strong>Clinical Ambiguities / Caveats:</strong>
                      <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-amber-200">
                        {searchResult.uncertainties.map((u, i) => (
                          <li key={i}>{u}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Verified Source Evidence */}
              <div>
                <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Authorized Document Evidence Citations ({searchResult.evidence?.length || 0})</span>
                </span>
                <div className="space-y-2">
                  {searchResult.evidence?.map((ev, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-200">{ev.documentTitle || ev.documentId}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-teal-400">
                            Page {ev.page || 1}
                          </span>
                        </div>
                        <div className="text-slate-400 italic text-[11px] bg-slate-900 p-2 rounded border border-slate-800">
                          "{ev.quote}"
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          onNavigateToCitation(ev.documentId, ev.page || 1);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-teal-600/20 hover:bg-teal-600/30 text-teal-300 border border-teal-500/40 text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 self-start sm:self-center"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View in Scan</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-850 flex items-center justify-between text-xs text-slate-400">
          <div className="text-[11px]">
            Strict ABAC enforcement: Only authorized patient records are ingested into RAG context.
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
