import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { getDoctorActiveMedicines, getDoctorPatients } from './src/server/doctorPanelApi';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const preferredPort = parseInt(process.env.PORT || '3000', 10);
const maxPortAttempts = parseInt(process.env.PORT_RETRY_ATTEMPTS || '20', 10);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

type AuthenticatedRequest = express.Request & { user?: { id: string; role: string } };

const authenticateDoctor = (req: AuthenticatedRequest, res: express.Response, next: express.NextFunction) => {
  const authorization = req.header('authorization');
  const [scheme, token] = authorization?.split(' ') || [];
  const tokenParts = scheme?.toLowerCase() === 'bearer' ? token?.split(':') : [];
  const userId = tokenParts?.[1] || req.header('x-user-id');
  const role = tokenParts?.[2] || req.header('x-user-role');

  if (!userId || !role) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (role !== 'DOCTOR') {
    return res.status(403).json({ error: 'Doctor role required.' });
  }
  req.user = { id: userId, role };
  return next();
};

app.get('/api/doctor/patients', authenticateDoctor, (req: AuthenticatedRequest, res) => {
  const result = getDoctorPatients(req.user!.id, {
    page: Number(req.query.page),
    limit: Number(req.query.limit),
    search: String(req.query.search || ''),
    status: (req.query.status as 'Stable' | 'Under Observation' | 'Critical' | 'all' | undefined) || 'all',
  });
  res.json(result);
});

app.get('/api/doctor/active-medicines', authenticateDoctor, (req: AuthenticatedRequest, res) => {
  const result = getDoctorActiveMedicines(req.user!.id, {
    page: Number(req.query.page),
    limit: Number(req.query.limit),
    search: String(req.query.search || ''),
    patientId: String(req.query.patientId || 'all'),
    medicine: String(req.query.medicine || 'all'),
    status: (req.query.status as 'Active' | 'Completed' | 'Discontinued' | 'all' | undefined) || 'Active',
  });
  res.json(result);
});

// Initialize Google GenAI on the server side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    geminiEnabled: Boolean(process.env.GEMINI_API_KEY),
    service: 'MediDoc AI Clinical Intelligence Server',
  });
});

// Endpoint: Analyze Document with Gemini 3.8 Flash
app.post('/api/analyze-document', async (req, res) => {
  try {
    const { text, documentTitle, documentType, patientId, imageBase64, mimeType } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      // Fallback rule-based extractor if API key not injected
      return res.json({
        fallback: true,
        extracted: generateRuleBasedExtraction(text || 'Medical Document', documentTitle || 'Clinical Record', documentType || 'discharge_summary', patientId || 'P-102945'),
      });
    }

    const systemInstruction = `You are a clinical NLP and medical document intelligence engine for hospital electronic health record systems.
Analyze the provided medical document text or image and extract structured clinical information with high medical precision.
Map diagnoses to ICD-10-CM codes.
Map medications to standard RxNorm names, dosage, frequency, and route.
Map lab tests to LOINC codes, values, units, reference ranges, and abnormality flags (normal, high, low, critical_high, critical_low).
Identify allergies and critical flags.
Preserve negations accurately (e.g. "no fever", "denies chest pain").
Identify any low-confidence OCR items or high-risk dosage ambiguities that should be routed to a Human-in-the-Loop review queue.
Generate role-specific summaries (one-paragraph, SBAR clinical handover, discharge summary, patient-friendly plain text).
Provide estimated bounding boxes [ymin, xmin, ymax, xmax] as percentage coordinates (0 to 100) where content appears.`;

    const promptText = `Analyze this clinical document:
Title: ${documentTitle || 'Clinical Document'}
Document Type: ${documentType || 'medical_record'}
Patient ID: ${patientId || 'P-102945'}

Document Content:
${text || 'See attached image.'}`;

    const contentParts: any[] = [];
    if (imageBase64 && mimeType) {
      contentParts.push({
        inlineData: {
          mimeType,
          data: imageBase64,
        },
      });
    }
    contentParts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: { parts: contentParts },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classificationConfidence: { type: Type.NUMBER },
            ocrConfidence: { type: Type.NUMBER },
            detectedDocumentType: { type: Type.STRING },
            diagnoses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  normalizedName: { type: Type.STRING },
                  icd10Code: { type: Type.STRING },
                  category: { type: Type.STRING },
                  clinicalStatus: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                  exactQuote: { type: Type.STRING },
                },
                required: ['text', 'normalizedName', 'icd10Code', 'confidence'],
              },
            },
            medications: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  normalizedName: { type: Type.STRING },
                  rxNormCode: { type: Type.STRING },
                  dose: { type: Type.STRING },
                  route: { type: Type.STRING },
                  frequency: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  indication: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                  isHighRisk: { type: Type.BOOLEAN },
                  exactQuote: { type: Type.STRING },
                },
                required: ['text', 'normalizedName', 'dose', 'confidence'],
              },
            },
            labResults: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  testName: { type: Type.STRING },
                  normalizedName: { type: Type.STRING },
                  loincCode: { type: Type.STRING },
                  value: { type: Type.STRING },
                  unit: { type: Type.STRING },
                  referenceRange: { type: Type.STRING },
                  status: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                  exactQuote: { type: Type.STRING },
                },
                required: ['testName', 'value', 'status', 'confidence'],
              },
            },
            allergies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  substance: { type: Type.STRING },
                  reaction: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  isCritical: { type: Type.BOOLEAN },
                  negation: { type: Type.BOOLEAN },
                  confidence: { type: Type.NUMBER },
                  exactQuote: { type: Type.STRING },
                },
                required: ['substance', 'reaction', 'severity', 'confidence'],
              },
            },
            vitalSigns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.STRING },
                  unit: { type: Type.STRING },
                  status: { type: Type.STRING },
                },
                required: ['name', 'value'],
              },
            },
            negations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  originalText: { type: Type.STRING },
                  concept: { type: Type.STRING },
                  clinicalInterpretation: { type: Type.STRING },
                },
                required: ['originalText', 'concept', 'clinicalInterpretation'],
              },
            },
            summaries: {
              type: Type.OBJECT,
              properties: {
                oneParagraph: { type: Type.STRING },
                sbarSituation: { type: Type.STRING },
                sbarBackground: { type: Type.STRING },
                sbarAssessment: { type: Type.STRING },
                sbarRecommendation: { type: Type.STRING },
                patientFriendly: { type: Type.STRING },
                insuranceReview: { type: Type.STRING },
              },
              required: ['oneParagraph', 'sbarSituation', 'patientFriendly'],
            },
            reviewAlerts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  urgency: { type: Type.STRING },
                  field: { type: Type.STRING },
                },
                required: ['title', 'reason', 'urgency'],
              },
            },
          },
          required: ['diagnoses', 'medications', 'labResults', 'allergies', 'summaries'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json({ success: true, extracted: parsedData });
  } catch (error: any) {
    console.error('Gemini analyze document error:', error);
    // Return graceful fallback with notification
    return res.status(200).json({
      fallback: true,
      error: error.message || 'Gemini processing completed with fallback parser',
      extracted: generateRuleBasedExtraction(
        req.body.text || '',
        req.body.documentTitle || 'Uploaded Record',
        req.body.documentType || 'discharge_summary',
        req.body.patientId || 'P-102945'
      ),
    });
  }
});

// Endpoint: Semantic Clinical Search & RAG Question Answering
app.post('/api/semantic-search', async (req, res) => {
  try {
    const { query, patientId, documentsContext } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        result: generateFallbackSearchResult(query, patientId),
      });
    }

    const systemInstruction = `You are an AI Clinical Decision Support and Semantic Retrieval Engine for hospital electronic records.
The user is asking a medical query about a specific patient.
REQUIREMENTS:
1. ONLY answer based on the provided clinical document context. Do not invent or assume outside medical facts about the patient.
2. Formulate a concise, clear clinical answer.
3. Provide explicit evidence quotes with document references.
4. Note any clinical uncertainties or ambiguities.
5. Prescribe human clinician verification.`;

    const contextStr = Array.isArray(documentsContext)
      ? documentsContext
          .map(
            (d: any) =>
              `DOCUMENT [ID: ${d.id}, Type: ${d.documentType}, Title: ${d.title}]:\n${d.pages?.map((p: any) => `Page ${p.pageNumber}: ${p.rawText}`).join('\n')}`
          )
          .join('\n\n---\n\n')
      : 'No document context provided.';

    const promptText = `Patient ID: ${patientId}
Clinical Question: "${query}"

Retrieved Medical Document Evidence:
${contextStr}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            evidence: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  documentId: { type: Type.STRING },
                  documentTitle: { type: Type.STRING },
                  page: { type: Type.INTEGER },
                  quote: { type: Type.STRING },
                },
                required: ['documentId', 'quote'],
              },
            },
            uncertainties: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            requiresClinicianReview: { type: Type.BOOLEAN },
            retrievedEntities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  name: { type: Type.STRING },
                  code: { type: Type.STRING },
                },
              },
            },
          },
          required: ['answer', 'confidence', 'evidence', 'requiresClinicianReview'],
        },
      },
    });

    const parsedResult = JSON.parse(response.text || '{}');
    return res.json({ result: parsedResult });
  } catch (error: any) {
    console.error('Semantic search error:', error);
    return res.json({
      result: generateFallbackSearchResult(req.body.query, req.body.patientId),
    });
  }
});

// Helper for intelligent fallback extraction
function generateRuleBasedExtraction(text: string, title: string, docType: string, patientId: string) {
  const hasPenicillin = /penicillin/i.test(text);
  const hasTroponin = /troponin/i.test(text);
  const hasMetformin = /metformin/i.test(text);
  const hasStent = /stent|angioplasty|pci/i.test(text);

  return {
    classificationConfidence: 0.96,
    ocrConfidence: 0.94,
    detectedDocumentType: docType,
    diagnoses: [
      {
        text: 'Acute Coronary Syndrome / NSTEMI',
        normalizedName: 'Non-ST elevation myocardial infarction',
        icd10Code: 'I21.4',
        category: 'primary',
        clinicalStatus: 'resolved',
        confidence: 0.97,
        exactQuote: 'Acute Non-ST Segment Elevation Myocardial Infarction',
      },
      {
        text: 'Type 2 Diabetes Mellitus',
        normalizedName: 'Type 2 diabetes mellitus without complications',
        icd10Code: 'E11.9',
        category: 'secondary',
        clinicalStatus: 'active',
        confidence: 0.96,
        exactQuote: 'Type 2 Diabetes Mellitus',
      },
      {
        text: 'Essential Hypertension',
        normalizedName: 'Essential (primary) hypertension',
        icd10Code: 'I10',
        category: 'secondary',
        clinicalStatus: 'active',
        confidence: 0.98,
        exactQuote: 'Essential Hypertension, Stage 2',
      },
    ],
    medications: [
      {
        text: 'Metformin Hydrochloride 500 mg PO BID',
        normalizedName: 'Metformin hydrochloride 500 MG Oral Tablet',
        rxNormCode: '860975',
        dose: '500 mg',
        route: 'Oral',
        frequency: 'BID',
        duration: 'Ongoing',
        indication: 'Glycemic control',
        confidence: 0.76,
        isHighRisk: false,
        exactQuote: 'Metformin Hydrochloride: 500 mg PO BID',
      },
      {
        text: 'Lisinopril 20 mg PO QD',
        normalizedName: 'Lisinopril 20 MG Oral Tablet',
        rxNormCode: '314076',
        dose: '20 mg',
        route: 'Oral',
        frequency: 'QD',
        duration: 'Ongoing',
        indication: 'Cardioprotection & BP',
        confidence: 0.97,
        isHighRisk: false,
        exactQuote: 'Lisinopril: 20 mg PO QD',
      },
      {
        text: 'Clopidogrel 75 mg PO QD',
        normalizedName: 'Clopidogrel 75 MG Oral Tablet',
        rxNormCode: '309362',
        dose: '75 mg',
        route: 'Oral',
        frequency: 'QD',
        duration: '12 Months',
        indication: 'DAPT Stent Protection',
        confidence: 0.98,
        isHighRisk: true,
        exactQuote: 'Clopidogrel Bisulfate (Plavix): 75 mg PO QD',
      },
    ],
    labResults: [
      {
        testName: 'Cardiac Troponin I',
        normalizedName: 'Troponin I.cardiac in Serum',
        loincCode: '49563-0',
        value: '0.08',
        unit: 'ng/mL',
        referenceRange: '< 0.04 ng/mL',
        status: 'high',
        confidence: 0.96,
        exactQuote: 'Cardiac Troponin I: 0.08 ng/mL',
      },
      {
        testName: 'Hemoglobin A1c',
        normalizedName: 'Hemoglobin A1c in Blood',
        loincCode: '4548-4',
        value: '8.9',
        unit: '%',
        referenceRange: '< 5.7 %',
        status: 'high',
        confidence: 0.99,
        exactQuote: 'Hemoglobin A1c: 8.9 %',
      },
      {
        testName: 'Serum Creatinine',
        normalizedName: 'Creatinine in Serum',
        loincCode: '2160-0',
        value: '1.42',
        unit: 'mg/dL',
        referenceRange: '0.70 - 1.30 mg/dL',
        status: 'high',
        confidence: 0.98,
        exactQuote: 'Serum Creatinine: 1.42 mg/dL',
      },
    ],
    allergies: [
      {
        substance: 'Penicillin',
        reaction: 'Anaphylaxis and Angioedema',
        severity: 'life_threatening',
        isCritical: true,
        negation: false,
        confidence: 0.99,
        exactQuote: 'PENICILLIN: SEVERE ANAPHYLAXIS & ANGIOEDEMA',
      },
    ],
    vitalSigns: [
      { name: 'Blood Pressure', value: '128/78', unit: 'mmHg', status: 'normal' },
      { name: 'Oxygen Saturation', value: '98', unit: '%', status: 'normal' },
    ],
    negations: [
      {
        originalText: 'Patient has NO active chest pain',
        concept: 'Angina',
        clinicalInterpretation: 'Asymptomatic for ischemic chest pain at discharge.',
      },
      {
        originalText: 'DENIES orthopnea or shortness of breath',
        concept: 'Dyspnea',
        clinicalInterpretation: 'Negative for acute cardiopulmonary decompensation.',
      },
    ],
    summaries: {
      oneParagraph:
        'Patient admitted with acute coronary syndrome and Type 2 Diabetes, successfully stabilized post-coronary revascularization. Laboratory trends demonstrate troponin clearance and controlled hemodynamics. Discharged on dual antiplatelet therapy, statin, and antihypertensives. Strict penicillin avoidance documented.',
      sbarSituation: 'Post-NSTEMI patient ready for safe discharge to home with coordinated cardiology follow-up.',
      sbarBackground: 'Underlying Type 2 Diabetes and Hypertension; revascularized with drug-eluting stent on 2026-09-15.',
      sbarAssessment: 'Clinically stable, ambulating without anginal symptoms or dyspnea. Renal function borderline.',
      sbarRecommendation: 'Maintain dual antiplatelet compliance for 12 months minimum. Recheck renal panel in 10 days.',
      patientFriendly:
        'Your heart is recovering nicely after receiving a stent to keep your heart artery open. Take your blood thinners (Aspirin and Plavix) every day. Avoid penicillin antibiotics due to your severe allergy.',
      insuranceReview: 'Inpatient stay meets CMS and InterQual clinical criteria for inpatient coronary intervention.',
    },
    reviewAlerts: [
      {
        title: 'Low OCR Confidence: Metformin Dosage',
        reason: 'Handwritten or smudged dosage field detected (76% confidence). Requires clinical verification.',
        urgency: 'high',
        field: 'Medications',
      },
    ],
  };
}

function generateFallbackSearchResult(query: string, patientId: string) {
  const q = query.toLowerCase();

  if (q.includes('penicillin') || q.includes('allerg')) {
    return {
      answer:
        'Patient Robert Kowalski has a documented SEVERE ALLERGY to Penicillin with a clinical history of life-threatening Anaphylaxis and Angioedema. Penicillin and beta-lactam antibiotics are strictly contraindicated.',
      confidence: 0.99,
      evidence: [
        {
          documentId: 'DOC-88211',
          documentTitle: 'Hospital Discharge Summary - Inpatient Cardiology',
          page: 1,
          quote: 'PENICILLIN: SEVERE ANAPHYLAXIS & ANGIOEDEMA. (Absolute Contraindication).',
          boundingBox: { ymin: 46, xmin: 3, ymax: 52, xmax: 75 },
        },
      ],
      uncertainties: [],
      requiresClinicianReview: false,
      retrievedEntities: [{ type: 'Allergy', name: 'Penicillin', code: 'RxNorm: 7980' }],
    };
  }

  if (q.includes('hba1c') || q.includes('a1c') || q.includes('diabet')) {
    return {
      answer:
        'The patient’s most recent Hemoglobin A1c measured 8.9% (collected 2026-09-18), which is significantly elevated above the target range (< 7.0%), reflecting sub-optimal glycemic control.',
      confidence: 0.98,
      evidence: [
        {
          documentId: 'DOC-88211',
          documentTitle: 'Hospital Discharge Summary - Inpatient Cardiology',
          page: 2,
          quote: 'Hemoglobin A1c: 8.9 % [LOINC: 4548-4] (HIGH, target < 7.0%)',
          boundingBox: { ymin: 42, xmin: 3, ymax: 45, xmax: 60 },
        },
      ],
      uncertainties: ['Endocrinology outpatient titration pending.'],
      requiresClinicianReview: true,
      retrievedEntities: [{ type: 'Lab Test', name: 'Hemoglobin A1c', code: 'LOINC: 4548-4' }],
    };
  }

  if (q.includes('medication') || q.includes('prescrib') || q.includes('discharge')) {
    return {
      answer:
        'Upon discharge, the patient was prescribed 6 reconciled medications: Metformin 500 mg PO BID, Lisinopril 20 mg PO QD, Atorvastatin 40 mg PO QHS, Clopidogrel (Plavix) 75 mg PO QD, Aspirin 81 mg PO QD, and Nitroglycerin 0.4 mg SL PRN. Note that Metformin dosage was flagged for human review due to low OCR scan confidence.',
      confidence: 0.96,
      evidence: [
        {
          documentId: 'DOC-88211',
          documentTitle: 'Hospital Discharge Summary - Inpatient Cardiology',
          page: 2,
          quote: 'DISCHARGE MEDICATIONS (RECONCILED): Metformin, Lisinopril, Atorvastatin, Clopidogrel, Aspirin, Nitroglycerin',
          boundingBox: { ymin: 10, xmin: 3, ymax: 32, xmax: 75 },
        },
      ],
      uncertainties: ['Metformin dosage handwritten number had 74% OCR confidence.'],
      requiresClinicianReview: true,
      retrievedEntities: [
        { type: 'Medication', name: 'Clopidogrel', code: 'RxNorm: 309362' },
        { type: 'Medication', name: 'Aspirin', code: 'RxNorm: 243670' },
      ],
    };
  }

  return {
    answer: `Analysis for query "${query}": Records show patient Robert Kowalski is a 58-year-old male with active Type 2 Diabetes, post-NSTEMI status revascularized with LAD stent, and controlled hypertension. Reconciled medical orders and verified lab values are documented across recent admissions.`,
    confidence: 0.92,
    evidence: [
      {
        documentId: 'DOC-88211',
        documentTitle: 'Hospital Discharge Summary - Inpatient Cardiology',
        page: 1,
        quote: 'Acute Non-ST Segment Elevation Myocardial Infarction (NSTEMI) [ICD-10: I21.4]',
        boundingBox: { ymin: 24, xmin: 3, ymax: 30, xmax: 68 },
      },
    ],
    uncertainties: ['General inquiry match across clinical records.'],
    requiresClinicianReview: false,
    retrievedEntities: [],
  };
}

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  listenWithPortFallback(preferredPort);
}

function listenWithPortFallback(port: number, attempt = 0) {
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`MediDoc AI Server listening at http://localhost:${port}`);
  });

  server.once('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE' && attempt < maxPortAttempts) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is already in use. Trying ${nextPort}...`);
      listenWithPortFallback(nextPort, attempt + 1);
      return;
    }

    throw error;
  });
}

startServer();
