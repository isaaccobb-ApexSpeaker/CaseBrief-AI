
export interface TranscriptAnalysis {
  witness: {
    name: string;
    role: string;
    credibility: "High" | "Medium" | "Low";
    notes: string;
  };
  admissions: { text: string; citation: string; impact: "High" | "Medium" | "Low" }[];
  impeachmentPoints: { claim: string; contradiction: string; citation: string }[];
  topicClusters: { topic: string; citations: string[] }[];
}

export interface Comment {
  id: string;
  targetId: string; // ID of the summary bullet or item being commented on
  author: string;
  avatar?: string;
  text: string;
  createdAt: string;
  resolved: boolean;
}

export interface Integration {
  id: string;
  name: string;
  type: "Storage" | "PracticeManagement" | "Communication";
  status: "Connected" | "Disconnected";
  lastSync?: string;
  icon: string;
}

// Extend existing types (virtual extension for mock data)
export const transcriptData: Record<string, TranscriptAnalysis> = {
  "d3": { // Deposition Transcript - John
    witness: {
      name: "John Smith",
      role: "Respondent",
      credibility: "Low",
      notes: "Witness was evasive regarding financial questions.",
    },
    admissions: [
      { text: "Admitted to owning a crypto wallet not listed in FL-150.", citation: "p.45:12-15", impact: "High" },
      { text: "Confirmed he did not visit the children in November.", citation: "p.12:04-08", impact: "Medium" }
    ],
    impeachmentPoints: [
      { claim: "Stated he has no offshore accounts.", contradiction: "Later stated he 'forgot' about the Cayman holdings.", citation: "p.45 vs p.89" }
    ],
    topicClusters: [
      { topic: "Finances", citations: ["p.10-15", "p.40-55"] },
      { topic: "Custody", citations: ["p.60-75"] }
    ]
  }
};

export const comments: Comment[] = [
  { id: "cm1", targetId: "s1", author: "Jane Doe (Paralegal)", text: "Verified this against the marriage certificate.", createdAt: "2024-12-31T10:00:00", resolved: true },
  { id: "cm2", targetId: "c1", author: "Senior Partner", text: "We need to subpoena the bank records for this.", createdAt: "2025-01-02T14:30:00", resolved: false }
];

export const integrations: Integration[] = [
  { id: "int1", name: "Clio", type: "PracticeManagement", status: "Connected", lastSync: "10 mins ago", icon: "clio" },
  { id: "int2", name: "Google Drive", type: "Storage", status: "Connected", lastSync: "1 hour ago", icon: "drive" },
  { id: "int3", name: "Dropbox", type: "Storage", status: "Disconnected", icon: "dropbox" },
  { id: "int4", name: "MyCase", type: "PracticeManagement", status: "Disconnected", icon: "mycase" }
];

export const usageStats = {
  hoursSaved: 142,
  docsProcessed: 485,
  planLimit: 1000,
  planName: "Pro"
};
