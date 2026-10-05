import React, { useState } from 'react';
import {
  X,
  TrendingUp,
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { Patient } from '../types/clinical';

interface LabTrendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
}

interface TrendSeries {
  id: string;
  name: string;
  loinc: string;
  unit: string;
  refLow: number;
  refHigh: number;
  criticalHigh?: number;
  criticalLow?: number;
  dataPoints: {
    date: string;
    encounter: string;
    value: number;
    flag: 'normal' | 'high' | 'low' | 'critical_high';
    note?: string;
  }[];
}

const MOCK_TREND_SERIES: TrendSeries[] = [
  {
    id: 'troponin',
    name: 'Cardiac Troponin I',
    loinc: '49563-0',
    unit: 'ng/mL',
    refLow: 0,
    refHigh: 0.04,
    criticalHigh: 0.1,
    dataPoints: [
      { date: '2026-09-14 18:00', encounter: 'ENC-55018 (ED Arrival)', value: 0.38, flag: 'critical_high', note: 'Acute NSTEMI Onset' },
      { date: '2026-09-15 06:00', encounter: 'ENC-55018 (Peak Post-Cath)', value: 0.42, flag: 'critical_high', note: 'Peak Myocardial Injury' },
      { date: '2026-09-16 08:00', encounter: 'ENC-55018 (CCU)', value: 0.24, flag: 'critical_high', note: 'Post-DES Clearance' },
      { date: '2026-09-17 08:00', encounter: 'ENC-55018 (Telemetry)', value: 0.12, flag: 'high', note: 'Stabilizing' },
      { date: '2026-09-18 07:00', encounter: 'ENC-55018 (Discharge)', value: 0.08, flag: 'high', note: 'Near Normalization' },
    ],
  },
  {
    id: 'hba1c',
    name: 'Hemoglobin A1c',
    loinc: '4548-4',
    unit: '%',
    refLow: 4.0,
    refHigh: 5.7,
    criticalHigh: 9.0,
    dataPoints: [
      { date: '2025-10-15', encounter: 'ENC-49210 (Endo Outpatient)', value: 7.6, flag: 'high' },
      { date: '2026-02-10', encounter: 'ENC-51204 (Annual Wellness)', value: 8.1, flag: 'high' },
      { date: '2026-06-12', encounter: 'ENC-53811 (Pre-Op Lab)', value: 8.4, flag: 'high' },
      { date: '2026-09-18', encounter: 'ENC-55018 (Inpatient Stay)', value: 8.9, flag: 'high', note: 'Poor Glycemic Control' },
    ],
  },
  {
    id: 'creatinine',
    name: 'Serum Creatinine',
    loinc: '2160-0',
    unit: 'mg/dL',
    refLow: 0.7,
    refHigh: 1.3,
    criticalHigh: 2.5,
    dataPoints: [
      { date: '2025-10-15', encounter: 'ENC-49210', value: 1.05, flag: 'normal' },
      { date: '2026-02-10', encounter: 'ENC-51204', value: 1.10, flag: 'normal', note: 'Baseline' },
      { date: '2026-09-15', encounter: 'ENC-55018 (Post-Angiogram)', value: 1.55, flag: 'high', note: 'Contrast Exposure' },
      { date: '2026-09-18', encounter: 'ENC-55018 (Discharge)', value: 1.42, flag: 'high', note: 'Recovering AKI' },
    ],
  },
  {
    id: 'potassium',
    name: 'Serum Potassium',
    loinc: '2823-3',
    unit: 'mmol/L',
    refLow: 3.5,
    refHigh: 5.1,
    criticalHigh: 6.0,
    dataPoints: [
      { date: '2026-06-12', encounter: 'ENC-53811', value: 4.4, flag: 'normal' },
      { date: '2026-09-14', encounter: 'ENC-55018 (Admission)', value: 4.8, flag: 'normal' },
      { date: '2026-09-16', encounter: 'ENC-55018', value: 4.5, flag: 'normal' },
      { date: '2026-09-18', encounter: 'ENC-55018 (Discharge)', value: 4.6, flag: 'normal' },
    ],
  },
];

export const LabTrendsModal: React.FC<LabTrendsModalProps> = ({
  isOpen,
  onClose,
  patient,
}) => {
  const [selectedSeriesId, setSelectedSeriesId] = useState<string>('troponin');

  if (!isOpen) return null;

  const currentSeries = MOCK_TREND_SERIES.find((s) => s.id === selectedSeriesId) || MOCK_TREND_SERIES[0];
  const maxVal = Math.max(...currentSeries.dataPoints.map((d) => d.value), currentSeries.refHigh * 1.3);
  const minVal = Math.min(...currentSeries.dataPoints.map((d) => d.value), currentSeries.refLow * 0.8, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Longitudinal Laboratory Biomarker Trends</span>
                <span className="font-mono text-teal-400 text-xs px-2 py-0.5 rounded bg-teal-950 border border-teal-800">
                  {patient.name} ({patient.mrn})
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Multi-encounter comparison, physiological reference ranges, and critical alert monitoring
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

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Test Selector Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {MOCK_TREND_SERIES.map((series) => (
              <button
                key={series.id}
                onClick={() => setSelectedSeriesId(series.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border flex items-center gap-2 ${
                  selectedSeriesId === series.id
                    ? 'bg-teal-600 text-white border-teal-500 shadow-md shadow-teal-600/20'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>{series.name}</span>
                <span className="font-mono text-[10px] opacity-80">
                  ({series.dataPoints[series.dataPoints.length - 1].value} {series.unit})
                </span>
              </button>
            ))}
          </div>

          {/* Current Test Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-slate-400 text-[11px]">Latest Value</span>
              <div className="text-xl font-bold font-mono text-slate-100 mt-1">
                {currentSeries.dataPoints[currentSeries.dataPoints.length - 1].value}{' '}
                <span className="text-xs font-normal text-slate-400">{currentSeries.unit}</span>
              </div>
              <span className="text-[10px] text-teal-400 font-mono">
                LOINC: {currentSeries.loinc}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-slate-400 text-[11px]">Normal Reference Range</span>
              <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
                {currentSeries.refLow} - {currentSeries.refHigh} {currentSeries.unit}
              </div>
              <span className="text-[10px] text-teal-300 font-medium">
                NABL Accredited Laboratory Standards (ISO 15189:2022)
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <span className="text-slate-400 text-[11px]">Clinical Trajectory</span>
              <div className="text-sm font-bold text-amber-400 mt-1 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Elevated (Under Active Management)</span>
              </div>
              <span className="text-[10px] text-slate-400">
                5 Historical measurements tracked
              </span>
            </div>
          </div>

          {/* Visual Trend Chart */}
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-6">
              <span className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
                <span>{currentSeries.name} Longitudinal Curve</span>
              </span>
              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/50 inline-block" />
                  <span>Normal Band ({currentSeries.refLow}-{currentSeries.refHigh})</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400 inline-block" />
                  <span>Observed Result</span>
                </span>
              </div>
            </div>

            {/* SVG Trend Line */}
            <div className="relative h-56 w-full">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 700 200">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Normal Range Reference Band */}
                {(() => {
                  const yHigh = 180 - ((currentSeries.refHigh - minVal) / (maxVal - minVal)) * 160;
                  const yLow = 180 - ((currentSeries.refLow - minVal) / (maxVal - minVal)) * 160;
                  return (
                    <rect
                      x="0"
                      y={Math.min(yHigh, yLow)}
                      width="700"
                      height={Math.max(10, Math.abs(yLow - yHigh))}
                      fill="#10b981"
                      fillOpacity="0.08"
                      stroke="#10b981"
                      strokeWidth="0.5"
                      strokeDasharray="4 4"
                    />
                  );
                })()}

                {/* Grid Lines */}
                <line x1="0" y1="20" x2="700" y2="20" stroke="#334155" strokeWidth="0.5" strokeDasharray="3 3" />
                <line x1="0" y1="100" x2="700" y2="100" stroke="#334155" strokeWidth="0.5" strokeDasharray="3 3" />
                <line x1="0" y1="180" x2="700" y2="180" stroke="#334155" strokeWidth="0.5" />

                {/* Area & Polyline */}
                {(() => {
                  const points = currentSeries.dataPoints.map((pt, idx) => {
                    const x = 50 + (idx / (currentSeries.dataPoints.length - 1)) * 600;
                    const y = 180 - ((pt.value - minVal) / (maxVal - minVal)) * 150;
                    return { x, y, pt };
                  });

                  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                  const areaD = `${pathD} L ${points[points.length - 1].x} 180 L ${points[0].x} 180 Z`;

                  return (
                    <>
                      <path d={areaD} fill="url(#chartGradient)" />
                      <path d={pathD} fill="none" stroke="#14b8a6" strokeWidth="3" />
                      {points.map((p, idx) => (
                        <g key={idx}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={p.pt.flag.includes('critical') ? 6 : 4.5}
                            fill={p.pt.flag.includes('critical') ? '#ef4444' : p.pt.flag === 'high' ? '#f59e0b' : '#14b8a6'}
                            stroke="#0f172a"
                            strokeWidth="2"
                          />
                          <text
                            x={p.x}
                            y={p.y - 12}
                            textAnchor="middle"
                            fill="#f8fafc"
                            fontSize="11"
                            fontWeight="bold"
                            fontFamily="monospace"
                          >
                            {p.pt.value}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* X-axis labels */}
            <div className="flex justify-between px-6 pt-3 text-[10px] text-slate-400 font-mono border-t border-slate-800 mt-2">
              {currentSeries.dataPoints.map((dp, i) => (
                <div key={i} className="text-center">
                  <div>{dp.date.split(' ')[0]}</div>
                  <div className="text-slate-500">{dp.date.split(' ')[1] || ''}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Historical Data Table */}
          <div className="bg-slate-850 rounded-xl border border-slate-800 overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-800 text-slate-300 font-semibold border-b border-slate-700">
                <tr>
                  <th className="p-3">Collection Date</th>
                  <th className="p-3">Encounter Context</th>
                  <th className="p-3">Measured Result</th>
                  <th className="p-3">Reference Range</th>
                  <th className="p-3">Abnormality Flag</th>
                  <th className="p-3">Clinical Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {currentSeries.dataPoints.map((dp, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 text-slate-300">
                    <td className="p-3 font-mono text-teal-300">{dp.date}</td>
                    <td className="p-3">{dp.encounter}</td>
                    <td className="p-3 font-bold font-mono text-slate-100">
                      {dp.value} {currentSeries.unit}
                    </td>
                    <td className="p-3 font-mono text-slate-400">
                      {currentSeries.refLow} - {currentSeries.refHigh} {currentSeries.unit}
                    </td>
                    <td className="p-3">
                      {dp.flag === 'critical_high' ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-600 text-white font-bold text-[10px]">
                          CRITICAL HIGH
                        </span>
                      ) : dp.flag === 'high' ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 font-semibold text-[10px]">
                          ELEVATED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-medium text-[10px]">
                          NORMAL
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-slate-400 italic">{dp.note || 'Routine check'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-850 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5 text-[11px]">
            <Info className="w-3.5 h-3.5 text-teal-400" />
            <span>Automated trend analysis based on certified hospital LOINC mapping</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
          >
            Close Trends View
          </button>
        </div>
      </div>
    </div>
  );
};
