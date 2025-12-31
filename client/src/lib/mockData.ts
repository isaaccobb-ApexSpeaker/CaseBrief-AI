import { Plus, Scale, FileText, Clock, Users, MessageSquare, Search, AlertCircle, CheckCircle2 } from "lucide-react";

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
}

export interface Document {
  id: string;
  name: string;
  type: "pdf" | "docx" | "txt" | "email";
  uploadDate: string;
  size: string;
  status: "Processed" | "Processing" | "Error";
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
  },
  {
    id: "M-2024-005",
    title: "State v. Jones",
    client: "Tom Jones",
    opposingParty: "State of California",
    jurisdiction: "Los Angeles Superior Court",
    type: "Criminal Defense",
    status: "Active",
    lastUpdated: "2024-12-31T08:00:00",
    documentCount: 8,
  },
];

export const documents: Document[] = [
  { id: "d1", name: "Initial Petition.pdf", type: "pdf", uploadDate: "2024-12-01", size: "2.4 MB", status: "Processed" },
  { id: "d2", name: "Financial Affidavit - Sarah.pdf", type: "pdf", uploadDate: "2024-12-05", size: "4.1 MB", status: "Processed" },
  { id: "d3", name: "Deposition Transcript - John.docx", type: "docx", uploadDate: "2024-12-15", size: "156 KB", status: "Processed" },
  { id: "d4", name: "Email Thread - Custody Negotiation.txt", type: "email", uploadDate: "2024-12-20", size: "12 KB", status: "Processed" },
  { id: "d5", name: "Property Appraisal.pdf", type: "pdf", uploadDate: "2024-12-29", size: "8.5 MB", status: "Processing" },
];

export const timelineEvents = [
  { date: "2010-06-15", title: "Date of Marriage", description: "Parties married in San Francisco, CA.", source: "Initial Petition.pdf (p. 2)" },
  { date: "2020-03-01", title: "Separation Date", description: "Parties physically separated.", source: "Declaration of Sarah Smith.pdf (p. 1)" },
  { date: "2024-11-10", title: "Petition Filed", description: "Petitioner filed for dissolution of marriage.", source: "Court Docket.pdf (p. 1)" },
  { date: "2024-12-15", title: "Deposition of Respondent", description: "John Smith deposed regarding hidden assets.", source: "Deposition Transcript.docx (p. 1)" },
];

export const keyPeople = [
  { name: "Sarah Smith", role: "Petitioner", relationship: "Wife", notes: "Seeking full custody." },
  { name: "John Smith", role: "Respondent", relationship: "Husband", notes: "Contesting asset division." },
  { name: "Dr. Emily Wong", role: "Expert Witness", relationship: "Child Psychologist", notes: "Evaluated children in Nov 2024." },
];

export const claims = [
  { title: "Child Custody", status: "Contested", description: "Petitioner seeks sole physical custody; Respondent seeks 50/50.", source: "Initial Petition.pdf" },
  { title: "Spousal Support", status: "Pending", description: "Petitioner requests $4,000/mo temporary support.", source: "FL-150.pdf" },
  { title: "Family Residence", status: "Agreed", description: "Parties agree to sell the home and split equity.", source: "Settlement Offer.email" },
];
