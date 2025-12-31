export type PracticeAreaType = 
  | "family_law" 
  | "personal_injury" 
  | "employment_law" 
  | "criminal_defense" 
  | "civil_litigation" 
  | "estate_planning";

export interface IssueItem {
  id: string;
  label: string;
  description: string;
  priority: "High" | "Medium" | "Low";
}

export interface MissingDocItem {
  id: string;
  label: string;
  reason: string;
  category: string;
  priority: "High" | "Medium" | "Low";
}

export interface ExportSection {
  id: string;
  title: string;
  order: number;
  required: boolean;
  description: string;
}

export interface PracticeAreaTemplate {
  id: PracticeAreaType;
  name: string;
  icon: string;
  description: string;
  color: string; // Tailwind color class
  defaultIssues: IssueItem[];
  defaultMissingDocs: MissingDocItem[];
  exportSections: ExportSection[];
  summaryPromptAdditions?: string; // Extra context for AI summary generation
}

export const PRACTICE_AREA_TEMPLATES: Record<PracticeAreaType, PracticeAreaTemplate> = {
  family_law: {
    id: "family_law",
    name: "Family Law",
    icon: "Users",
    description: "Divorce, custody, support, and domestic relations matters",
    color: "text-pink-500",
    defaultIssues: [
      {
        id: "custody",
        label: "Child Custody & Visitation",
        description: "Legal and physical custody arrangements for minor children",
        priority: "High",
      },
      {
        id: "support",
        label: "Child Support",
        description: "Financial support obligations and calculation",
        priority: "High",
      },
      {
        id: "spousal_support",
        label: "Spousal Support/Alimony",
        description: "Temporary or permanent support for spouse",
        priority: "High",
      },
      {
        id: "property_division",
        label: "Property Division",
        description: "Division of community and separate property",
        priority: "High",
      },
      {
        id: "domestic_violence",
        label: "Domestic Violence",
        description: "Restraining orders and protective measures",
        priority: "High",
      },
      {
        id: "relocation",
        label: "Move-Away/Relocation",
        description: "Parental relocation with minor children",
        priority: "Medium",
      },
    ],
    defaultMissingDocs: [
      {
        id: "income_expense",
        label: "Income & Expense Declaration",
        reason: "Required for support calculations",
        category: "Financial",
        priority: "High",
      },
      {
        id: "tax_returns",
        label: "Tax Returns (3 years)",
        reason: "Income verification for support",
        category: "Financial",
        priority: "High",
      },
      {
        id: "bank_statements",
        label: "Bank Statements (6 months)",
        reason: "Asset and cash flow verification",
        category: "Financial",
        priority: "High",
      },
      {
        id: "property_appraisal",
        label: "Property Appraisal",
        reason: "Valuation of real property",
        category: "Financial",
        priority: "Medium",
      },
      {
        id: "school_records",
        label: "Children's School Records",
        reason: "Educational needs and custody factors",
        category: "Custody",
        priority: "Medium",
      },
      {
        id: "medical_records",
        label: "Children's Medical Records",
        reason: "Health needs and custody factors",
        category: "Custody",
        priority: "Medium",
      },
      {
        id: "restraining_order",
        label: "Restraining Order (if applicable)",
        reason: "Safety and custody considerations",
        category: "Safety",
        priority: "High",
      },
    ],
    exportSections: [
      { id: "executive_summary", title: "Executive Summary", order: 1, required: true, description: "Key facts and relief requested" },
      { id: "procedural_history", title: "Procedural History", order: 2, required: true, description: "Timeline of filings and court orders" },
      { id: "custody_analysis", title: "Custody & Visitation Analysis", order: 3, required: false, description: "Best interest factors and recommendations" },
      { id: "support_calculation", title: "Support Calculation", order: 4, required: false, description: "Child and spousal support amounts" },
      { id: "property_schedule", title: "Property & Debt Schedule", order: 5, required: false, description: "Community and separate property division" },
      { id: "source_index", title: "Source Index", order: 6, required: true, description: "Citation index for all sources" },
    ],
    summaryPromptAdditions: "Focus on custody factors (best interest of child), support calculations (income/expenses), property characterization (community vs. separate), and any domestic violence concerns.",
  },

  personal_injury: {
    id: "personal_injury",
    name: "Personal Injury",
    icon: "HeartPulse",
    description: "Auto accidents, slip & fall, medical malpractice, and injury claims",
    color: "text-red-500",
    defaultIssues: [
      {
        id: "liability",
        label: "Liability & Fault",
        description: "Determination of who is at fault for the injury",
        priority: "High",
      },
      {
        id: "medical_damages",
        label: "Medical Damages",
        description: "Past and future medical expenses",
        priority: "High",
      },
      {
        id: "lost_wages",
        label: "Lost Wages & Earning Capacity",
        description: "Income loss and future earning capacity",
        priority: "High",
      },
      {
        id: "pain_suffering",
        label: "Pain & Suffering",
        description: "Non-economic damages for physical and emotional distress",
        priority: "High",
      },
      {
        id: "comparative_fault",
        label: "Comparative Fault",
        description: "Plaintiff's percentage of fault (if any)",
        priority: "Medium",
      },
      {
        id: "statute_limitations",
        label: "Statute of Limitations",
        description: "Filing deadline compliance",
        priority: "High",
      },
    ],
    defaultMissingDocs: [
      {
        id: "medical_records",
        label: "Complete Medical Records",
        reason: "Document extent of injuries and treatment",
        category: "Medical",
        priority: "High",
      },
      {
        id: "medical_bills",
        label: "Medical Bills & Invoices",
        reason: "Calculate economic damages",
        category: "Medical",
        priority: "High",
      },
      {
        id: "police_report",
        label: "Police/Accident Report",
        reason: "Establish liability and fault",
        category: "Liability",
        priority: "High",
      },
      {
        id: "witness_statements",
        label: "Witness Statements",
        reason: "Corroborate plaintiff's version of events",
        category: "Liability",
        priority: "Medium",
      },
      {
        id: "photos_scene",
        label: "Photos of Accident Scene",
        reason: "Visual evidence of conditions",
        category: "Evidence",
        priority: "Medium",
      },
      {
        id: "photos_injuries",
        label: "Photos of Injuries",
        reason: "Document visible injuries",
        category: "Medical",
        priority: "High",
      },
      {
        id: "wage_loss",
        label: "Wage Loss Documentation",
        reason: "Prove lost income",
        category: "Economic",
        priority: "High",
      },
      {
        id: "insurance_policy",
        label: "Insurance Policy",
        reason: "Determine coverage limits",
        category: "Insurance",
        priority: "Medium",
      },
    ],
    exportSections: [
      { id: "executive_summary", title: "Executive Summary", order: 1, required: true, description: "Key facts, injuries, and damages" },
      { id: "incident_overview", title: "Incident Overview", order: 2, required: true, description: "How the injury occurred" },
      { id: "liability_analysis", title: "Liability Analysis", order: 3, required: true, description: "Fault determination and legal theories" },
      { id: "medical_summary", title: "Medical Treatment Summary", order: 4, required: true, description: "Injuries, treatment, and prognosis" },
      { id: "damages_calculation", title: "Damages Calculation", order: 5, required: true, description: "Economic and non-economic damages" },
      { id: "source_index", title: "Source Index", order: 6, required: true, description: "Citation index for all sources" },
    ],
    summaryPromptAdditions: "Emphasize liability factors, causation of injuries, medical treatment timeline, economic damages (medical bills, lost wages), and non-economic damages (pain and suffering). Note any comparative fault issues.",
  },

  employment_law: {
    id: "employment_law",
    name: "Employment Law",
    icon: "Briefcase",
    description: "Wrongful termination, discrimination, harassment, and wage claims",
    color: "text-blue-500",
    defaultIssues: [
      {
        id: "wrongful_termination",
        label: "Wrongful Termination",
        description: "Termination in violation of law or public policy",
        priority: "High",
      },
      {
        id: "discrimination",
        label: "Discrimination",
        description: "Protected class discrimination (age, race, gender, etc.)",
        priority: "High",
      },
      {
        id: "harassment",
        label: "Harassment",
        description: "Hostile work environment or quid pro quo harassment",
        priority: "High",
      },
      {
        id: "retaliation",
        label: "Retaliation",
        description: "Adverse action for protected activity",
        priority: "High",
      },
      {
        id: "wage_hour",
        label: "Wage & Hour Violations",
        description: "Unpaid wages, overtime, meal/rest breaks",
        priority: "High",
      },
      {
        id: "fmla_ada",
        label: "FMLA/ADA Violations",
        description: "Leave interference or disability accommodation failure",
        priority: "Medium",
      },
    ],
    defaultMissingDocs: [
      {
        id: "employment_contract",
        label: "Employment Contract/Offer Letter",
        reason: "Establish employment terms",
        category: "Employment",
        priority: "High",
      },
      {
        id: "personnel_file",
        label: "Complete Personnel File",
        reason: "Performance reviews, warnings, disciplinary records",
        category: "Employment",
        priority: "High",
      },
      {
        id: "termination_letter",
        label: "Termination Letter",
        reason: "Stated reason for termination",
        category: "Termination",
        priority: "High",
      },
      {
        id: "pay_stubs",
        label: "Pay Stubs (all employment)",
        reason: "Calculate wage damages",
        category: "Wages",
        priority: "High",
      },
      {
        id: "emails_texts",
        label: "Relevant Emails/Texts",
        reason: "Evidence of discrimination/harassment",
        category: "Evidence",
        priority: "High",
      },
      {
        id: "handbook",
        label: "Employee Handbook/Policies",
        reason: "Establish employer policies",
        category: "Employment",
        priority: "Medium",
      },
      {
        id: "eeoc_charge",
        label: "EEOC Charge & Right to Sue Letter",
        reason: "Required for federal discrimination claims",
        category: "Administrative",
        priority: "High",
      },
      {
        id: "medical_docs",
        label: "Medical Documentation (if applicable)",
        reason: "Support disability or FMLA claims",
        category: "Medical",
        priority: "Medium",
      },
    ],
    exportSections: [
      { id: "executive_summary", title: "Executive Summary", order: 1, required: true, description: "Key claims and relief sought" },
      { id: "employment_history", title: "Employment History", order: 2, required: true, description: "Hire date, position, performance" },
      { id: "claims_analysis", title: "Claims Analysis", order: 3, required: true, description: "Legal basis for each claim" },
      { id: "evidence_summary", title: "Evidence Summary", order: 4, required: true, description: "Key emails, witnesses, documents" },
      { id: "damages_calculation", title: "Damages Calculation", order: 5, required: true, description: "Lost wages, emotional distress, punitive" },
      { id: "source_index", title: "Source Index", order: 6, required: true, description: "Citation index for all sources" },
    ],
    summaryPromptAdditions: "Focus on protected class status, adverse employment action, causal connection, comparable treatment of others, and damages (back pay, front pay, emotional distress). Identify direct and circumstantial evidence of discrimination or retaliation.",
  },

  criminal_defense: {
    id: "criminal_defense",
    name: "Criminal Defense",
    icon: "Scale",
    description: "Felony, misdemeanor, DUI, and criminal matters",
    color: "text-purple-500",
    defaultIssues: [
      {
        id: "charges",
        label: "Charges & Elements",
        description: "Specific charges and required elements of proof",
        priority: "High",
      },
      {
        id: "search_seizure",
        label: "Search & Seizure Issues",
        description: "Fourth Amendment violations",
        priority: "High",
      },
      {
        id: "miranda",
        label: "Miranda Warnings",
        description: "Statements obtained in violation of rights",
        priority: "High",
      },
      {
        id: "probable_cause",
        label: "Probable Cause",
        description: "Lawfulness of arrest or detention",
        priority: "High",
      },
      {
        id: "witness_credibility",
        label: "Witness Credibility",
        description: "Impeachment and credibility issues",
        priority: "Medium",
      },
      {
        id: "sentencing",
        label: "Sentencing Issues",
        description: "Aggravating/mitigating factors for sentencing",
        priority: "Medium",
      },
    ],
    defaultMissingDocs: [
      {
        id: "charging_docs",
        label: "Charging Documents",
        reason: "Complaint, indictment, or information",
        category: "Procedural",
        priority: "High",
      },
      {
        id: "police_reports",
        label: "Police Reports",
        reason: "Arrest circumstances and allegations",
        category: "Investigation",
        priority: "High",
      },
      {
        id: "discovery",
        label: "Prosecution Discovery",
        reason: "Evidence and witness lists",
        category: "Evidence",
        priority: "High",
      },
      {
        id: "body_cam",
        label: "Body Camera/Dash Cam Footage",
        reason: "Visual evidence of arrest",
        category: "Evidence",
        priority: "High",
      },
      {
        id: "forensic_reports",
        label: "Forensic/Lab Reports",
        reason: "Scientific evidence (DNA, blood, fingerprints)",
        category: "Evidence",
        priority: "High",
      },
      {
        id: "911_call",
        label: "911 Call/Dispatch Records",
        reason: "Initial report of incident",
        category: "Evidence",
        priority: "Medium",
      },
      {
        id: "witness_statements",
        label: "Witness Statements",
        reason: "Identify favorable/unfavorable witnesses",
        category: "Evidence",
        priority: "Medium",
      },
      {
        id: "criminal_history",
        label: "Defendant's Criminal History",
        reason: "Sentencing and impeachment issues",
        category: "Background",
        priority: "Medium",
      },
    ],
    exportSections: [
      { id: "executive_summary", title: "Executive Summary", order: 1, required: true, description: "Charges, facts, and defense theory" },
      { id: "procedural_posture", title: "Procedural Posture", order: 2, required: true, description: "Current status and upcoming dates" },
      { id: "facts_timeline", title: "Facts & Timeline", order: 3, required: true, description: "Chronological account of events" },
      { id: "legal_issues", title: "Legal Issues & Motions", order: 4, required: true, description: "Constitutional issues and suppression motions" },
      { id: "defense_strategy", title: "Defense Strategy", order: 5, required: false, description: "Theory of defense and trial strategy" },
      { id: "source_index", title: "Source Index", order: 6, required: true, description: "Citation index for all sources" },
    ],
    summaryPromptAdditions: "Identify constitutional issues (Fourth, Fifth, Sixth Amendment), evidentiary problems, witness credibility issues, and potential defenses. Note any Brady/Giglio material and sentencing factors.",
  },

  civil_litigation: {
    id: "civil_litigation",
    name: "Civil Litigation",
    icon: "Gavel",
    description: "Contract disputes, business litigation, and general civil matters",
    color: "text-orange-500",
    defaultIssues: [
      {
        id: "breach_contract",
        label: "Breach of Contract",
        description: "Violation of contractual obligations",
        priority: "High",
      },
      {
        id: "fraud",
        label: "Fraud/Misrepresentation",
        description: "Intentional or negligent misrepresentation",
        priority: "High",
      },
      {
        id: "negligence",
        label: "Negligence",
        description: "Failure to exercise reasonable care",
        priority: "High",
      },
      {
        id: "damages",
        label: "Damages",
        description: "Economic and consequential damages",
        priority: "High",
      },
      {
        id: "jurisdiction",
        label: "Jurisdiction & Venue",
        description: "Proper court and location",
        priority: "Medium",
      },
      {
        id: "statute_limitations",
        label: "Statute of Limitations",
        description: "Timeliness of claims",
        priority: "High",
      },
    ],
    defaultMissingDocs: [
      {
        id: "complaint",
        label: "Complaint/Answer",
        reason: "Pleadings and claims at issue",
        category: "Pleadings",
        priority: "High",
      },
      {
        id: "contract",
        label: "Contract/Agreement",
        reason: "Terms and obligations",
        category: "Contracts",
        priority: "High",
      },
      {
        id: "correspondence",
        label: "Relevant Correspondence",
        reason: "Emails, letters establishing claims",
        category: "Evidence",
        priority: "High",
      },
      {
        id: "financial_docs",
        label: "Financial Documents",
        reason: "Damages calculation",
        category: "Damages",
        priority: "High",
      },
      {
        id: "invoices",
        label: "Invoices & Payment Records",
        reason: "Amounts owed or paid",
        category: "Damages",
        priority: "High",
      },
      {
        id: "expert_reports",
        label: "Expert Reports",
        reason: "Technical or industry standard analysis",
        category: "Expert",
        priority: "Medium",
      },
      {
        id: "discovery_responses",
        label: "Discovery Responses",
        reason: "Interrogatories, RFPs, admissions",
        category: "Discovery",
        priority: "Medium",
      },
    ],
    exportSections: [
      { id: "executive_summary", title: "Executive Summary", order: 1, required: true, description: "Claims, defenses, and relief sought" },
      { id: "procedural_history", title: "Procedural History", order: 2, required: true, description: "Filing date, motions, and status" },
      { id: "factual_background", title: "Factual Background", order: 3, required: true, description: "Chronological facts" },
      { id: "legal_analysis", title: "Legal Analysis", order: 4, required: true, description: "Claims, elements, and defenses" },
      { id: "damages_analysis", title: "Damages Analysis", order: 5, required: true, description: "Calculation and proof of damages" },
      { id: "source_index", title: "Source Index", order: 6, required: true, description: "Citation index for all sources" },
    ],
    summaryPromptAdditions: "Analyze contract formation, performance, breach, and damages. Identify affirmative defenses, counterclaims, and third-party liability. Calculate economic damages with precision.",
  },

  estate_planning: {
    id: "estate_planning",
    name: "Estate Planning",
    icon: "Landmark",
    description: "Wills, trusts, probate, and estate administration",
    color: "text-green-500",
    defaultIssues: [
      {
        id: "will_validity",
        label: "Will Validity",
        description: "Testamentary capacity and proper execution",
        priority: "High",
      },
      {
        id: "trust_administration",
        label: "Trust Administration",
        description: "Trustee duties and beneficiary rights",
        priority: "High",
      },
      {
        id: "asset_valuation",
        label: "Asset Valuation",
        description: "Estate and trust asset valuations",
        priority: "High",
      },
      {
        id: "beneficiaries",
        label: "Beneficiary Disputes",
        description: "Conflicts over distributions",
        priority: "Medium",
      },
      {
        id: "estate_tax",
        label: "Estate Tax Issues",
        description: "Federal and state tax obligations",
        priority: "Medium",
      },
      {
        id: "conservatorship",
        label: "Conservatorship/Guardianship",
        description: "Capacity and appointment issues",
        priority: "Medium",
      },
    ],
    defaultMissingDocs: [
      {
        id: "will",
        label: "Will/Codicils",
        reason: "Testamentary intent and distributions",
        category: "Estate Documents",
        priority: "High",
      },
      {
        id: "trust_documents",
        label: "Trust Documents",
        reason: "Trust terms and distributions",
        category: "Estate Documents",
        priority: "High",
      },
      {
        id: "death_certificate",
        label: "Death Certificate",
        reason: "Proof of death for probate",
        category: "Vital Records",
        priority: "High",
      },
      {
        id: "asset_list",
        label: "Asset Inventory",
        reason: "Complete list of estate assets",
        category: "Assets",
        priority: "High",
      },
      {
        id: "appraisals",
        label: "Property Appraisals",
        reason: "Fair market value of assets",
        category: "Assets",
        priority: "High",
      },
      {
        id: "financial_statements",
        label: "Bank/Investment Statements",
        reason: "Account values and ownership",
        category: "Assets",
        priority: "High",
      },
      {
        id: "tax_returns",
        label: "Tax Returns (3 years)",
        reason: "Income and estate tax calculation",
        category: "Tax",
        priority: "Medium",
      },
      {
        id: "beneficiary_designations",
        label: "Beneficiary Designations",
        reason: "Non-probate transfer confirmation",
        category: "Estate Documents",
        priority: "Medium",
      },
    ],
    exportSections: [
      { id: "executive_summary", title: "Executive Summary", order: 1, required: true, description: "Decedent, estate value, and issues" },
      { id: "estate_overview", title: "Estate Overview", order: 2, required: true, description: "Decedent, heirs, and estate composition" },
      { id: "asset_schedule", title: "Asset & Debt Schedule", order: 3, required: true, description: "Complete inventory with values" },
      { id: "distribution_plan", title: "Distribution Plan", order: 4, required: true, description: "Per will/trust or intestacy" },
      { id: "tax_analysis", title: "Tax Analysis", order: 5, required: false, description: "Estate and income tax considerations" },
      { id: "source_index", title: "Source Index", order: 6, required: true, description: "Citation index for all sources" },
    ],
    summaryPromptAdditions: "Focus on testamentary intent, asset characterization (probate vs. non-probate), beneficiary identification, tax implications, and fiduciary duties. Note any will contests or trust disputes.",
  },
};

// Helper function to get template by ID
export function getTemplateById(id: PracticeAreaType): PracticeAreaTemplate {
  return PRACTICE_AREA_TEMPLATES[id];
}

// Helper function to get all templates as array
export function getAllTemplates(): PracticeAreaTemplate[] {
  return Object.values(PRACTICE_AREA_TEMPLATES);
}

// Helper function to get template display name
export function getTemplateDisplayName(id: PracticeAreaType): string {
  return PRACTICE_AREA_TEMPLATES[id]?.name || id;
}
