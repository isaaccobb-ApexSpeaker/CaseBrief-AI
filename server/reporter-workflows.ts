export interface WorkflowTemplate {
  name: string;
  description: string;
  category: "deposition" | "trial" | "arbitration" | "medical_records" | "hearing" | "conference" | "interview";
  systemPrompt: string;
  outputFormat: string;
  includeCitations: boolean;
  includePageRefs: boolean;
  includeTimestamps: boolean;
  sortOrder: number;
}

export const SUMMARY_WORKFLOWS: WorkflowTemplate[] = [
  // DEPOSITION WORKFLOWS (8)
  {
    name: "Deposition Executive Summary",
    description: "High-level overview of key testimony, admissions, and notable exchanges",
    category: "deposition",
    systemPrompt: `You are an expert legal transcript analyst. Create a comprehensive executive summary of this deposition transcript. Include:
- Witness identification and background
- Key admissions and concessions
- Critical testimony supporting/undermining claims
- Notable contradictions or inconsistencies
- Areas requiring follow-up
Every statement must include page and line citations in format [Page X, Lines Y-Z].`,
    outputFormat: "executive_summary",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 1,
  },
  {
    name: "Deposition Fact Chronology",
    description: "Timeline of events as testified with exact citations",
    category: "deposition",
    systemPrompt: `Create a detailed chronological timeline of all facts and events mentioned in this deposition. For each event include:
- Date/time (if mentioned)
- Description of event
- Who was involved
- Source testimony with exact page/line citations
Format as a clear timeline with citations [Page X, Lines Y-Z].`,
    outputFormat: "timeline",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 2,
  },
  {
    name: "Deposition Witness Credibility Analysis",
    description: "Track inconsistencies, evasions, and credibility indicators",
    category: "deposition",
    systemPrompt: `Analyze this deposition for witness credibility indicators. Document:
- Direct contradictions within testimony
- Evasive or non-responsive answers
- Memory lapses on important topics
- Changes in demeanor or certainty
- Admissions against interest
- Areas of strong vs. weak testimony
Include exact citations [Page X, Lines Y-Z] for each observation.`,
    outputFormat: "analysis",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 3,
  },
  {
    name: "Deposition Cross-Examination Prep",
    description: "Key points for cross with impeachment opportunities",
    category: "deposition",
    systemPrompt: `Prepare cross-examination materials from this deposition. Create:
- List of all specific factual admissions with citations
- Potential impeachment points
- Contradictions to prior statements
- Weaknesses in testimony to exploit
- Strong quotes to use at trial
- Questions the witness avoided or struggled with
Format with clear headers and exact citations [Page X, Lines Y-Z].`,
    outputFormat: "cross_prep",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 4,
  },
  {
    name: "Deposition Damages Analysis",
    description: "Extract all testimony related to damages and injuries",
    category: "deposition",
    systemPrompt: `Extract and analyze all testimony related to damages from this deposition:
- Physical injuries described
- Medical treatment mentioned
- Lost wages/income
- Property damage
- Emotional/psychological impact
- Future damages anticipated
Include exact citations [Page X, Lines Y-Z] for each item.`,
    outputFormat: "damages",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 5,
  },
  {
    name: "Deposition Liability Analysis",
    description: "Extract testimony establishing or refuting liability",
    category: "deposition",
    systemPrompt: `Analyze this deposition for liability-related testimony:
- Admissions of fault or responsibility
- Evidence of negligence or intent
- Testimony on duty of care
- Breach of duty evidence
- Causation testimony
- Comparative fault indicators
Include exact citations [Page X, Lines Y-Z] and note strength of each point.`,
    outputFormat: "liability",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 6,
  },
  {
    name: "Deposition Expert Witness Analysis",
    description: "Detailed analysis of expert qualifications and opinions",
    category: "deposition",
    systemPrompt: `Analyze this expert witness deposition:
- Expert qualifications and background
- Opinions expressed with citations
- Basis for each opinion
- Limitations acknowledged
- Weaknesses in methodology
- Prior testimony history
- Fee arrangements
Format with citations [Page X, Lines Y-Z] for each point.`,
    outputFormat: "expert_analysis",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 7,
  },
  {
    name: "Deposition Document Reference Index",
    description: "Index of all documents referenced with testimony excerpts",
    category: "deposition",
    systemPrompt: `Create a comprehensive index of all documents referenced in this deposition:
- Exhibit number and description
- Pages where discussed
- Key testimony about each document
- Witness's characterization of document
- Authentication issues
Format as a searchable index with citations [Page X, Lines Y-Z].`,
    outputFormat: "document_index",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 8,
  },

  // TRIAL WORKFLOWS (5)
  {
    name: "Trial Testimony Summary",
    description: "Day-by-day summary of trial testimony",
    category: "trial",
    systemPrompt: `Summarize this trial transcript with:
- Witness identification and role
- Key testimony highlights
- Critical objections and rulings
- Significant exhibits introduced
- Jury reaction indicators
- Strategic observations
Include citations [Page X, Lines Y-Z] for all key points.`,
    outputFormat: "trial_summary",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 10,
  },
  {
    name: "Trial Objections & Rulings Log",
    description: "Track all objections, responses, and court rulings",
    category: "trial",
    systemPrompt: `Create a comprehensive log of all objections during this trial:
- Objecting party
- Basis for objection
- Response (if any)
- Court's ruling
- Evidence excluded or admitted
- Potential appellate issues
Format as a table with citations [Page X, Lines Y-Z].`,
    outputFormat: "objections_log",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 11,
  },
  {
    name: "Trial Jury Instructions Analysis",
    description: "Summary of proposed and given jury instructions",
    category: "trial",
    systemPrompt: `Analyze the jury instruction proceedings:
- Instructions proposed by each party
- Court's modifications
- Objections to instructions
- Final instructions given
- Preservation of issues for appeal
Include citations [Page X, Lines Y-Z].`,
    outputFormat: "jury_instructions",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 12,
  },
  {
    name: "Trial Opening/Closing Analysis",
    description: "Analysis of opening statements and closing arguments",
    category: "trial",
    systemPrompt: `Analyze this opening statement or closing argument:
- Key themes presented
- Promises made to jury
- Evidence highlighted
- Weaknesses addressed
- Emotional appeals
- Rhetorical techniques
Include citations [Page X, Lines Y-Z].`,
    outputFormat: "argument_analysis",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 13,
  },
  {
    name: "Trial Cross-Examination Highlights",
    description: "Key moments from cross-examination testimony",
    category: "trial",
    systemPrompt: `Extract cross-examination highlights:
- Damaging admissions obtained
- Successful impeachment
- Witness difficulties
- Key exhibits used
- Objections during cross
- Rehabilitation on redirect
Include citations [Page X, Lines Y-Z].`,
    outputFormat: "cross_highlights",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 14,
  },

  // ARBITRATION WORKFLOWS (3)
  {
    name: "Arbitration Hearing Summary",
    description: "Comprehensive summary of arbitration proceedings",
    category: "arbitration",
    systemPrompt: `Summarize this arbitration hearing:
- Issues presented
- Key testimony from each witness
- Exhibits admitted
- Arbitrator questions and concerns
- Evidentiary rulings
- Procedural matters
Include citations [Page X, Lines Y-Z].`,
    outputFormat: "arbitration_summary",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 20,
  },
  {
    name: "Arbitration Contract Interpretation",
    description: "Focus on testimony regarding contract terms",
    category: "arbitration",
    systemPrompt: `Extract testimony related to contract interpretation:
- Contract terms discussed
- Party's understanding of terms
- Course of dealing evidence
- Industry custom testimony
- Ambiguity discussions
- Damages calculations
Include citations [Page X, Lines Y-Z].`,
    outputFormat: "contract_analysis",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 21,
  },
  {
    name: "Arbitration Employment Dispute",
    description: "Summary focused on employment law issues",
    category: "arbitration",
    systemPrompt: `Summarize employment-related testimony:
- Employment history
- Performance issues
- Discrimination/harassment claims
- Retaliation evidence
- Damages and mitigation
- Company policy testimony
Include citations [Page X, Lines Y-Z].`,
    outputFormat: "employment_summary",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 22,
  },

  // MEDICAL RECORDS WORKFLOWS (4)
  {
    name: "Medical Records Chronology",
    description: "Timeline of medical treatment with key findings",
    category: "medical_records",
    systemPrompt: `Create a chronological summary of medical records:
- Date of each visit/procedure
- Provider and facility
- Chief complaint
- Diagnosis/findings
- Treatment provided
- Prognosis notes
Format as timeline with page citations.`,
    outputFormat: "medical_timeline",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 30,
  },
  {
    name: "Medical Records IME Summary",
    description: "Independent Medical Examination analysis",
    category: "medical_records",
    systemPrompt: `Analyze this IME report or testimony:
- Examiner qualifications
- Examination findings
- Comparison to treating records
- Opinions on causation
- Disability assessment
- Areas of agreement/disagreement with treaters
Include page citations.`,
    outputFormat: "ime_summary",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 31,
  },
  {
    name: "Medical Records Injury Progression",
    description: "Track injury evolution from incident through treatment",
    category: "medical_records",
    systemPrompt: `Document the progression of injuries:
- Initial presentation
- Evolution of symptoms
- Treatment response
- Complications
- Current status
- Future prognosis
Include citations to medical records.`,
    outputFormat: "injury_progression",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 32,
  },
  {
    name: "Medical Records Life Care Plan Analysis",
    description: "Analysis of life care plan and future medical needs",
    category: "medical_records",
    systemPrompt: `Analyze life care planning documents:
- Future medical needs
- Cost projections
- Treatment recommendations
- Equipment/supplies needed
- Home care requirements
- Vocational implications
Include page citations.`,
    outputFormat: "life_care_analysis",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: false,
    sortOrder: 33,
  },

  // HEARING WORKFLOWS (2)
  {
    name: "Motion Hearing Summary",
    description: "Summary of motion arguments and court rulings",
    category: "hearing",
    systemPrompt: `Summarize this motion hearing:
- Motion at issue
- Moving party's arguments
- Opposition arguments
- Court's questions
- Ruling and reasoning
- Conditions or requirements
Include citations [Page X, Lines Y-Z].`,
    outputFormat: "motion_summary",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 40,
  },
  {
    name: "Status Conference Summary",
    description: "Track scheduling and procedural matters",
    category: "hearing",
    systemPrompt: `Summarize this status conference:
- Discovery status
- Motion deadlines
- Trial preparation status
- Scheduling orders
- Outstanding issues
- Next steps required
Include citations [Page X, Lines Y-Z].`,
    outputFormat: "status_summary",
    includeCitations: true,
    includePageRefs: true,
    includeTimestamps: true,
    sortOrder: 41,
  },
];

export function getWorkflowsByCategory(category: string): WorkflowTemplate[] {
  return SUMMARY_WORKFLOWS.filter(w => w.category === category);
}

export function getAllCategories(): string[] {
  return Array.from(new Set(SUMMARY_WORKFLOWS.map(w => w.category)));
}
