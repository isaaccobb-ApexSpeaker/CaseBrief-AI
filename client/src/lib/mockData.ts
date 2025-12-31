import { Plus, Scale, FileText, Clock, Users, MessageSquare, Search, AlertCircle, CheckCircle2, AlertTriangle, FileWarning, CheckSquare, Calendar as CalendarIcon } from "lucide-react";

export type MatterStatus = "Active" | "Pending" | "Closed" | "Archived";
export type MatterType = "Family Law" | "Civil Litigation" | "Criminal Defense" | "Probate" | "Personal Injury" | "Employment Law";

export interface Matter {
  id: string;
  title: string;
  client: string;
  opposingParty: string;
  jurisdiction: string;
  type: MatterType;
  status: MatterStatus;
  lastUpdated: string;
  documentCount: number;
  versions: Version[];
  templateId: string;
  isDemo?: boolean;
}

export const DEMO_LABEL = "Fictional – Demo Only";

export interface Version {
  id: string;
  date: string;
  changes: string;
  author: string;
}

export interface Document {
  id: string;
  name: string;
  type: "pleading" | "order" | "financial_statement" | "police_report" | "transcript" | "email" | "medical_record" | "employment_contract" | "other";
  uploadDate: string;
  size: string;
  status: "Processed" | "Processing" | "Error";
  entities?: number;
}

export interface Entity {
  id: string;
  name: string;
  type: "Person" | "Organization" | "Address" | "Judge" | "Attorney";
  role?: string;
  mentions: number;
}

export interface Contradiction {
  id: string;
  title: string;
  description: string;
  severity: "High" | "Medium" | "Low";
  sourceA: string;
  sourceB: string;
}

export interface MissingDoc {
  id: string;
  name: string;
  reason: string;
  priority: "High" | "Medium" | "Low";
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  status: "Pending" | "Completed";
  assignedTo?: string;
}

export interface Claim {
    title: string;
    status: "Contested" | "Agreed" | "Pending" | "Resolved";
    description: string;
    source: string;
}

// Template Definitions
export interface MatterTemplate {
  id: string;
  name: string;
  description: string;
  defaultClaims: string[]; // Potential claims to look for
  checklist: string[]; // Default tasks
  requiredDocs: string[]; // Docs to flag if missing
}

export const templates: Record<string, MatterTemplate> = {
  "family_law": {
    id: "family_law",
    name: "Family Law",
    description: "Divorce, custody, support, and asset division matters.",
    defaultClaims: ["Child Custody", "Spousal Support", "Child Support", "Asset Characterization", "Domestic Violence"],
    checklist: ["File Petition", "Serve Respondent", "Financial Disclosures (FL-150)", "Meet & Confer", "Settlement Proposal"],
    requiredDocs: ["Marriage Certificate", "Tax Returns (3 Years)", "Pay Stubs", "Bank Statements"]
  },
  "personal_injury": {
    id: "personal_injury",
    name: "Personal Injury",
    description: "Auto accidents, slip & fall, and medical malpractice.",
    defaultClaims: ["Liability", "Medical Damages", "Lost Wages", "Pain & Suffering", "Loss of Consortium"],
    checklist: ["Request Police Report", "Preservation Letter", "Request Medical Records", "Demand Letter", "File Complaint"],
    requiredDocs: ["Police Report", "Medical Bills", "Incident Photos", "Witness Statements", "Insurance Policy"]
  },
  "criminal_defense": {
    id: "criminal_defense",
    name: "Criminal Defense",
    description: "Felony and misdemeanor defense cases.",
    defaultClaims: ["Probable Cause", "Miranda Violation", "Search & Seizure", "Alibi", "Self Defense"],
    checklist: ["Arraignment", "Request Discovery", "Motion to Suppress", "Plea Negotiation", "Preliminary Hearing"],
    requiredDocs: ["Police Report", "Arrest Warrant", "Body Cam Footage", "Lab Results", "Witness List"]
  },
  "employment_law": {
    id: "employment_law",
    name: "Employment Law",
    description: "Wrongful termination, discrimination, and wage disputes.",
    defaultClaims: ["Wrongful Termination", "Discrimination", "Harassment", "Wage & Hour", "Retaliation"],
    checklist: ["EEOC Complaint", "Right to Sue Letter", "Preservation of Evidence", "Deposition of Manager", "Mediation"],
    requiredDocs: ["Employment Contract", "Employee Handbook", "Termination Letter", "Performance Reviews", "Pay Stubs"]
  }
};

export const matters: Matter[] = [
  // Demo Matters - Fictional data for demonstration purposes
  {
    id: "demo-matter-1",
    title: "In re Marriage of Johnson",
    client: "Sarah Johnson",
    opposingParty: "Michael Johnson",
    jurisdiction: "Demo Court - Fictional",
    type: "Family Law",
    templateId: "family_law",
    status: "Active",
    lastUpdated: new Date().toISOString(),
    documentCount: 5,
    versions: [],
    isDemo: true,
  },
  {
    id: "demo-matter-2",
    title: "Williams v. Acme Corporation",
    client: "James Williams",
    opposingParty: "Acme Corporation",
    jurisdiction: "Demo Court - Fictional",
    type: "Personal Injury",
    templateId: "personal_injury",
    status: "Active",
    lastUpdated: new Date().toISOString(),
    documentCount: 6,
    versions: [],
    isDemo: true,
  },
  {
    id: "demo-matter-3",
    title: "Chen v. TechStart Inc.",
    client: "Linda Chen",
    opposingParty: "TechStart Inc.",
    jurisdiction: "Demo Court - Fictional",
    type: "Employment Law",
    templateId: "employment_law",
    status: "Active",
    lastUpdated: new Date().toISOString(),
    documentCount: 5,
    versions: [],
    isDemo: true,
  },
  // Real user matters below
  {
    id: "M-2024-001",
    title: "Smith v. Smith (Divorce)",
    client: "Sarah Smith",
    opposingParty: "John Smith",
    jurisdiction: "San Francisco Superior Court",
    type: "Family Law",
    templateId: "family_law",
    status: "Active",
    lastUpdated: "2024-12-30T10:00:00",
    documentCount: 12,
    versions: [
      { id: "v1", date: "2024-12-01", changes: "Initial Case Creation", author: "John Doe" },
      { id: "v2", date: "2024-12-15", changes: "Added Deposition Transcripts", author: "John Doe" },
      { id: "v3", date: "2024-12-30", changes: "Updated Timeline & Evidence Map", author: "System (AI)" },
    ]
  },
  {
    id: "M-2024-002",
    title: "Estate of Eleanor Rigby",
    client: "Paul McCartney",
    opposingParty: "N/A",
    jurisdiction: "Liverpool Probate Registry",
    type: "Probate", // Fallback to generic behavior if no template
    templateId: "probate_generic",
    status: "Active",
    lastUpdated: "2024-12-28T14:30:00",
    documentCount: 45,
    versions: []
  },
  {
    id: "M-2023-089",
    title: "Doe v. MegaCorp",
    client: "Jane Doe",
    opposingParty: "MegaCorp Inc.",
    jurisdiction: "US District Court, Northern District of CA",
    type: "Civil Litigation",
    templateId: "civil_generic",
    status: "Pending",
    lastUpdated: "2024-11-15T09:15:00",
    documentCount: 128,
    versions: []
  },
  // New Matters for Templates
  {
    id: "M-2024-PI-01",
    title: "Garcia v. Swift Transport",
    client: "Maria Garcia",
    opposingParty: "Swift Transport Co.",
    jurisdiction: "Los Angeles Superior Court",
    type: "Personal Injury",
    templateId: "personal_injury",
    status: "Active",
    lastUpdated: "2025-01-02T09:00:00",
    documentCount: 8,
    versions: []
  },
  {
    id: "M-2024-CR-05",
    title: "People v. Johnson",
    client: "Michael Johnson",
    opposingParty: "State of New York",
    jurisdiction: "New York County Criminal Court",
    type: "Criminal Defense",
    templateId: "criminal_defense",
    status: "Active",
    lastUpdated: "2025-01-03T11:00:00",
    documentCount: 15,
    versions: []
  },
    {
    id: "M-2024-EMP-02",
    title: "Chen v. TechGiant",
    client: "David Chen",
    opposingParty: "TechGiant Systems",
    jurisdiction: "Santa Clara Superior Court",
    type: "Employment Law",
    templateId: "employment_law",
    status: "Active",
    lastUpdated: "2025-01-04T14:00:00",
    documentCount: 22,
    versions: []
  },
];

export const documents: Document[] = [
  { id: "d1", name: "Initial Petition.pdf", type: "pleading", uploadDate: "2024-12-01", size: "2.4 MB", status: "Processed", entities: 5 },
  { id: "d2", name: "Financial Affidavit - Sarah.pdf", type: "financial_statement", uploadDate: "2024-12-05", size: "4.1 MB", status: "Processed", entities: 8 },
  { id: "d3", name: "Deposition Transcript - John.docx", type: "transcript", uploadDate: "2024-12-15", size: "156 KB", status: "Processed", entities: 12 },
  { id: "d4", name: "Email Thread - Custody Negotiation.txt", type: "email", uploadDate: "2024-12-20", size: "12 KB", status: "Processed", entities: 4 },
  { id: "d5", name: "Property Appraisal.pdf", type: "other", uploadDate: "2024-12-29", size: "8.5 MB", status: "Processed", entities: 2 },
  // PI Docs
  { id: "d6", name: "Police Report #9921.pdf", type: "police_report", uploadDate: "2025-01-02", size: "3.1 MB", status: "Processed", entities: 6 },
  { id: "d7", name: "Medical Records - ER.pdf", type: "medical_record", uploadDate: "2025-01-02", size: "15 MB", status: "Processing", entities: 0 },
];

export const timelineEvents = [
  { date: "2010-06-15", title: "Date of Marriage", description: "Parties married in San Francisco, CA.", source: "Initial Petition.pdf (p. 2)" },
  { date: "2020-03-01", title: "Separation Date", description: "Parties physically separated.", source: "Declaration of Sarah Smith.pdf (p. 1)" },
  { date: "2024-11-10", title: "Petition Filed", description: "Petitioner filed for dissolution of marriage.", source: "Court Docket.pdf (p. 1)" },
  { date: "2024-12-15", title: "Deposition of Respondent", description: "John Smith deposed regarding hidden assets.", source: "Deposition Transcript.docx (p. 1)" },
];

export const keyPeople: Entity[] = [
  { id: "p1", name: "Sarah Smith", role: "Petitioner", type: "Person", mentions: 45 },
  { id: "p2", name: "John Smith", role: "Respondent", type: "Person", mentions: 38 },
  { id: "p3", name: "Dr. Emily Wong", role: "Expert Witness", type: "Person", mentions: 12 },
  { id: "p4", name: "Hon. Jane D. Limit", role: "Presiding Judge", type: "Judge", mentions: 5 },
  { id: "p5", name: "TechStart Inc.", role: "Respondent's Employer", type: "Organization", mentions: 8 },
];

// Mock Claims per Template (Ideally these would be dynamically loaded based on matter ID)
export const claims: Record<string, Claim[]> = {
    "M-2024-001": [ // Family Law
        { title: "Child Custody", status: "Contested", description: "Petitioner seeks sole physical custody; Respondent seeks 50/50.", source: "Initial Petition.pdf" },
        { title: "Spousal Support", status: "Pending", description: "Petitioner requests $4,000/mo temporary support.", source: "FL-150.pdf" },
        { title: "Family Residence", status: "Agreed", description: "Parties agree to sell the home and split equity.", source: "Settlement Offer.email" },
    ],
    "M-2024-PI-01": [ // Personal Injury
        { title: "Liability", status: "Contested", description: "Defendant claims Plaintiff ran red light. Witness contradicts.", source: "Police Report.pdf" },
        { title: "Medical Damages", status: "Pending", description: "Total medical bills to date: $45,000.", source: "Medical Billing Summary.xlsx" },
        { title: "Lost Wages", status: "Resolved", description: "Employer confirmed 3 weeks missed work.", source: "Employment Verification.pdf" },
    ],
    "M-2024-CR-05": [ // Criminal
        { title: "Probable Cause", status: "Contested", description: "Defense argues stop was pretextual without reasonable suspicion.", source: "Arrest Report.pdf" },
        { title: "Miranda Rights", status: "Agreed", description: "Miranda warning given at 10:45 PM.", source: "Body Cam Transcript.docx" },
    ],
    "M-2024-EMP-02": [ // Employment
        { title: "Wrongful Termination", status: "Contested", description: "Plaintiff alleges firing was due to whistleblowing.", source: "Complaint.pdf" },
        { title: "Retaliation", status: "Pending", description: "Performance review dropped 2 days after HR report.", source: "Performance Review 2024.pdf" },
    ]
};


export const contradictions: Contradiction[] = [
  { 
    id: "c1", 
    title: "Income Discrepancy", 
    description: "Respondent reported $120k/yr in FL-150 but Bank Statements show avg monthly deposits of $18k ($216k/yr).", 
    severity: "High", 
    sourceA: "Financial Affidavit (FL-150) p.3", 
    sourceB: "Chase Bank Statement (Nov 2024) p.2" 
  },
  { 
    id: "c2", 
    title: "Separation Date Conflict", 
    description: "Petitioner claims separation date of March 1, 2020. Respondent claims June 15, 2021 in response.", 
    severity: "Medium", 
    sourceA: "Petition for Dissolution p.2", 
    sourceB: "Response to Petition p.2" 
  }
];

export const missingDocs: Record<string, MissingDoc[]> = {
    "M-2024-001": [
        { id: "m1", name: "2023 Tax Returns (Respondent)", reason: "Required to verify income consistency with W2s.", priority: "High" },
        { id: "m2", name: "Wells Fargo Savings #9921 Statements", reason: "Account mentioned in deposition but no statements produced.", priority: "High" },
    ],
    "M-2024-PI-01": [
        { id: "m3", name: "Ambulance Report", reason: "Need to verify initial injury description.", priority: "High" },
        { id: "m4", name: "Scene Photos", reason: "Police report mentions photos taken but not produced.", priority: "Medium" },
    ],
    "M-2024-CR-05": [
        { id: "m5", name: "Lab Calibration Records", reason: "Breathalyzer maintenance logs needed.", priority: "High" },
    ],
     "M-2024-EMP-02": [
        { id: "m6", name: "Employee Handbook 2024", reason: "Need specific policy on grievance reporting.", priority: "Medium" },
    ]
};


export const tasks: Record<string, Task[]> = {
  "M-2024-001": [
    { id: "t1", title: "Request Production of Documents (Set 2)", dueDate: "2025-01-10", priority: "High", status: "Pending" },
    { id: "t2", title: "Schedule Forensic Accountant Review", dueDate: "2025-01-15", priority: "Medium", status: "Pending" },
  ],
  "M-2024-PI-01": [
    { id: "t3", title: "Send Preservation Letter to Trucking Co", dueDate: "2025-01-05", priority: "High", status: "Pending" },
    { id: "t4", title: "Request Medical Records (Kaiser)", dueDate: "2025-01-08", priority: "High", status: "Pending" },
  ],
    "M-2024-CR-05": [
    { id: "t5", title: "File Motion to Suppress", dueDate: "2025-01-12", priority: "High", status: "Pending" },
  ],
    "M-2024-EMP-02": [
    { id: "t6", title: "Draft EEOC Complaint", dueDate: "2025-01-20", priority: "High", status: "Pending" },
  ]
};
