import { Plus, Scale, FileText, Clock, Users, MessageSquare, Search, AlertCircle, CheckCircle2, AlertTriangle, FileWarning, CheckSquare, Calendar as CalendarIcon } from "lucide-react";

export type MatterStatus = "Active" | "Pending" | "Closed" | "Archived";
export type MatterType = "Family Law" | "Civil Litigation" | "Criminal Defense" | "Probate";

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
}

export interface Version {
  id: string;
  date: string;
  changes: string;
  author: string;
}

export interface Document {
  id: string;
  name: string;
  type: "pleading" | "order" | "financial_statement" | "police_report" | "transcript" | "email" | "other";
  uploadDate: string;
  size: string;
  status: "Processed" | "Processing" | "Error";
  entities?: number; // count of extracted entities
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

export const matters: Matter[] = [
  {
    id: "M-2024-001",
    title: "Smith v. Smith (Divorce)",
    client: "Sarah Smith",
    opposingParty: "John Smith",
    jurisdiction: "San Francisco Superior Court",
    type: "Family Law",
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
    type: "Probate",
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
    status: "Pending",
    lastUpdated: "2024-11-15T09:15:00",
    documentCount: 128,
    versions: []
  },
];

export const documents: Document[] = [
  { id: "d1", name: "Initial Petition.pdf", type: "pleading", uploadDate: "2024-12-01", size: "2.4 MB", status: "Processed", entities: 5 },
  { id: "d2", name: "Financial Affidavit - Sarah.pdf", type: "financial_statement", uploadDate: "2024-12-05", size: "4.1 MB", status: "Processed", entities: 8 },
  { id: "d3", name: "Deposition Transcript - John.docx", type: "transcript", uploadDate: "2024-12-15", size: "156 KB", status: "Processed", entities: 12 },
  { id: "d4", name: "Email Thread - Custody Negotiation.txt", type: "email", uploadDate: "2024-12-20", size: "12 KB", status: "Processed", entities: 4 },
  { id: "d5", name: "Property Appraisal.pdf", type: "other", uploadDate: "2024-12-29", size: "8.5 MB", status: "Processed", entities: 2 },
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

export const claims = [
  { title: "Child Custody", status: "Contested", description: "Petitioner seeks sole physical custody; Respondent seeks 50/50.", source: "Initial Petition.pdf" },
  { title: "Spousal Support", status: "Pending", description: "Petitioner requests $4,000/mo temporary support.", source: "FL-150.pdf" },
  { title: "Family Residence", status: "Agreed", description: "Parties agree to sell the home and split equity.", source: "Settlement Offer.email" },
];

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

export const missingDocs: MissingDoc[] = [
  { id: "m1", name: "2023 Tax Returns (Respondent)", reason: "Required to verify income consistency with W2s.", priority: "High" },
  { id: "m2", name: "Wells Fargo Savings #9921 Statements", reason: "Account mentioned in deposition but no statements produced.", priority: "High" },
  { id: "m3", name: "Parenting Plan Proposal", reason: "Required before next mediation session.", priority: "Medium" },
];

export const tasks: Task[] = [
  { id: "t1", title: "Request Production of Documents (Set 2)", dueDate: "2025-01-10", priority: "High", status: "Pending" },
  { id: "t2", title: "Schedule Forensic Accountant Review", dueDate: "2025-01-15", priority: "Medium", status: "Pending" },
  { id: "t3", title: "Draft Reply Declaration", dueDate: "2025-01-08", priority: "High", status: "Pending" },
];
