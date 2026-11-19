# MediDoc

## Project Description

Prepared from the project demo video. Technology details marked as inferred should be confirmed against the actual implementation.

## 1. Overview

MediDoc is a web platform integrated with India's ABDM (Ayushman Bharat Digital Mission) ecosystem. It turns unstructured hospital records (discharge summaries, OPD notes, lab reports) into structured, verified, searchable clinical data. It serves two audiences: patients, through a Citizen Portal, and doctors, through a Doctor Workstation.

## 2. Problem

- Clinical records in India are mostly scanned PDFs or free text, with no standard coding.
- Patients cannot understand their own reports.
- Doctors lose time reconciling medications and chasing critical lab values.
- Automated extraction is risky unless a human verifies low-confidence results.

## 3. Key Features

### Citizen / Patient Portal

- Login via ABHA (14-digit Health ID).
- Health overview: active conditions, daily medicines, records, and next appointment.
- Plain-language diagnosis cards with medical imagery (e.g., coronary artery disease, Type 2 diabetes, and hypertension) and a status such as Recovering, Monitored, or Active.
- Medication timeline with dosing history (e.g., a statin titrated from 20 to 40 to 80 mg), schedule, purpose, and refill alerts.
- Allergy and contraindication panel (e.g., critical penicillin allergy) and pertinent negatives.
- “Ask AI about my health reports” assistant.

### Doctor Workstation

- Dashboard: assigned patients, department bed census, pending lab clarifications, active medicines, and appointments.
- Searchable patient roster with status filters (Stable, Under Observation).
- Cross-patient active-medicine view.
- Lab Trends and a critical-value queue (e.g., potassium 6.2 mmol/L) with “Order Stat Repeat” and “Clarify and Sign Off” actions.
- Longitudinal clinical notes with templates, saved to the EMR.

### Document Analyzer (Split Screen)

- The original document sits on the left; extracted clinical entities sit on the right, linked back to the source page.
- Entities are filterable by Diagnoses, Medications, Labs, Allergies, and Pertinent Negatives.
- Each entity carries a confidence score and a verified/pending badge.

### Grounded Clinical Search (RAG)

- Natural-language questions such as “Which medications were prescribed after hospital discharge?”
- Answers are grounded in the patient's own records, with source citations and a clinical-ambiguities caveat.

### Human-in-the-Loop Review Queue

- Items are prioritized by urgency (high/medium) for low OCR confidence and critical values.
- The reviewer sees the raw OCR value beside the proposed correction, adds an audit-trail note, and accepts, modifies, or rejects.

### Safety and Compliance Cues

- Break-Glass emergency access.
- ABAC-based access control (patients see only authorized records).
- Document integrity hashing (SHA-256).
- References to NABH-accredited facilities and DPDPA 2023 compliance.

## 4. Technical Segment

The following layer details are observed or inferred from the project demo. Inferred details should be confirmed against the actual implementation.

| Layer | Details |
|---|---|
| Frontend | Single-page web app served at `localhost:3000`; dark, responsive UI; role-based portals; split-pane PDF viewer with coordinate heatmap highlighting. |
| Ingestion | Document upload (PDF), OCR, and per-field confidence scoring. |
| NLP / extraction | LLM-based clinical NER (a Gemini Flash-class model is shown in the UI) producing structured entities with source-page coordinates. |
| Terminology standards | ICD-10-CM (diagnoses), LOINC (labs), and RxNorm-style medication normalization. |
| Retrieval (RAG) | Embeddings and a vector index over each patient's documents; retrieval limited to the patient; answers cite sources and flag ambiguity. |
| Validation layer | Rules for low-OCR-confidence and critical-value thresholds that route items to the review queue. |
| Security | ABAC, break-glass audit logging, SHA-256 document hashes, consent-aware access, and PII protection (DPDPA). |
| Interoperability | ABDM and ABHA integration, with FHIR-style structured output (inferred). |

## 5. Workflow

- Reviewer rationale and a timestamped trail are maintained for every verified or modified value.
