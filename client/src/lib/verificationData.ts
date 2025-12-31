export interface Citation {
  id: string;
  docId: string;
  docName: string;
  page: number;
  snippet: string; // The exact text match for highlighting
  confidence: number; // 0-1 score
}

export interface VerifiedStatement {
  id: string;
  text: string;
  citations: Citation[];
  confidenceLevel: "High" | "Medium" | "Low"; // derived from citation count/quality
  flagged?: boolean; // Hallucination risk
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: "Upload" | "Generate" | "Verify" | "Export";
  details: string;
  hash?: string; // Content hash for non-repudiation
}

export const verifiedSummary: VerifiedStatement[] = [
  {
    id: "s1",
    text: "Parties were married on June 15, 2010 in San Francisco, CA.",
    confidenceLevel: "High",
    citations: [
      { id: "c1", docId: "d1", docName: "Initial Petition.pdf", page: 2, snippet: "Date of Marriage: June 15, 2010", confidence: 0.98 },
      { id: "c2", docId: "d2", docName: "Marriage Certificate.pdf", page: 1, snippet: "State of California License and Certificate of Marriage... Date: 06/15/2010", confidence: 0.99 }
    ]
  },
  {
    id: "s2",
    text: "Respondent John Smith is employed at TechStart Inc. with a reported base salary of $120,000.",
    confidenceLevel: "Medium",
    citations: [
      { id: "c3", docId: "d3", docName: "Financial Affidavit (FL-150).pdf", page: 3, snippet: "Employer: TechStart Inc... Gross Monthly Income: $10,000", confidence: 0.85 }
    ]
  },
  {
    id: "s3",
    text: "Petitioner alleges Respondent maintains undisclosed cryptocurrency accounts.",
    confidenceLevel: "Medium",
    citations: [
      { id: "c4", docId: "d4", docName: "Declaration of Sarah Smith.pdf", page: 4, snippet: "I have observed John trading on Coinbase... he stated he moved funds to a cold wallet.", confidence: 0.75 }
    ]
  },
  {
    id: "s4", // Example of a flagged statement (potential hallucination or low confidence)
    text: "The parties own a vacation property in Lake Tahoe.",
    confidenceLevel: "Low",
    flagged: true,
    citations: [] // Missing evidence
  }
];

export const auditLog: AuditLogEntry[] = [
  { id: "l1", timestamp: "2024-12-31T09:15:22", user: "John Doe (Attorney)", action: "Upload", details: "Uploaded 12 files to Matter M-2024-001", hash: "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" },
  { id: "l2", timestamp: "2024-12-31T09:16:45", user: "System (AI)", action: "Generate", details: "Generated Executive Summary v1.0", hash: "sha256:88d4266fd4e6338d13b845fcf289579d209c897823b9217da3e161936f031589" },
  { id: "l3", timestamp: "2024-12-31T10:05:00", user: "John Doe (Attorney)", action: "Verify", details: "Manually verified statement s1 and s2", hash: "sha256:a5b4266fd4e6338d13b845fcf289579d209c897823b9217da3e161936f031512" },
];
