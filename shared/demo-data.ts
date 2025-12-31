export const DEMO_MATTERS = [
  {
    id: "demo-matter-1",
    title: "In re Marriage of Johnson",
    client: "Sarah Johnson",
    opposingParty: "Michael Johnson",
    status: "Active" as const,
    practiceArea: "family_law" as const,
    templateId: "family_law",
    isDemo: true,
    summary: "High-conflict custody dispute involving allegations of parental alienation. Three minor children ages 8, 11, and 14. Petitioner seeking sole legal custody with supervised visitation for Respondent.",
    documents: [
      { id: "demo-doc-1-1", name: "Petition for Dissolution", type: "pleading" },
      { id: "demo-doc-1-2", name: "Respondent's Deposition", type: "transcript" },
      { id: "demo-doc-1-3", name: "Custody Evaluation Report", type: "exhibit" },
      { id: "demo-doc-1-4", name: "Financial Declaration", type: "financial_statement" },
      { id: "demo-doc-1-5", name: "Text Message Exhibits", type: "correspondence" },
    ],
    timeline: [
      { date: "2023-06-15", title: "Separation", description: "Parties physically separated" },
      { date: "2023-08-01", title: "Petition Filed", description: "Petitioner filed for dissolution" },
      { date: "2023-09-10", title: "Temporary Orders", description: "Court issued temporary custody orders" },
      { date: "2024-01-15", title: "Custody Evaluation", description: "Evaluation completed by Dr. Martinez" },
      { date: "2024-03-20", title: "Deposition", description: "Respondent's deposition taken" },
    ],
    summaryBullets: [
      {
        id: "demo-sb-1-1",
        text: "Petitioner alleges Respondent has engaged in parental alienation by making disparaging remarks about Petitioner to the children.",
        citations: [
          { docName: "Custody Evaluation Report", page: 12, excerpt: "Mother reports father frequently tells children that 'mommy doesn't love you anymore' and 'mommy is trying to take you away from me.'" },
          { docName: "Text Message Exhibits", page: 3, excerpt: "Text from father to 14-year-old: 'Your mom is being difficult on purpose. She doesn't care about our family.'" },
        ],
        confidence: "High",
        verified: true,
      },
      {
        id: "demo-sb-1-2",
        text: "Custody evaluator recommends joint legal custody with primary physical custody to Petitioner.",
        citations: [
          { docName: "Custody Evaluation Report", page: 28, excerpt: "It is this evaluator's recommendation that the parties share joint legal custody, with primary physical custody awarded to Mother." },
        ],
        confidence: "High",
        verified: true,
      },
      {
        id: "demo-sb-1-3",
        text: "Respondent's monthly income is $12,500 based on W-2 and bonus documentation.",
        citations: [
          { docName: "Financial Declaration", page: 2, excerpt: "Gross monthly income from employment: $10,000 base salary plus average monthly bonus of $2,500." },
        ],
        confidence: "High",
        verified: false,
      },
    ],
  },
  {
    id: "demo-matter-2",
    title: "Williams v. Acme Corporation",
    client: "James Williams",
    opposingParty: "Acme Corporation",
    status: "Active" as const,
    practiceArea: "personal_injury" as const,
    templateId: "personal_injury",
    isDemo: true,
    summary: "Workplace injury case involving forklift accident. Plaintiff sustained L4-L5 disc herniation requiring surgical intervention. Employer disputes OSHA compliance violations.",
    documents: [
      { id: "demo-doc-2-1", name: "Complaint", type: "pleading" },
      { id: "demo-doc-2-2", name: "Medical Records - Initial ER Visit", type: "medical_record" },
      { id: "demo-doc-2-3", name: "MRI Report", type: "medical_record" },
      { id: "demo-doc-2-4", name: "OSHA Inspection Report", type: "exhibit" },
      { id: "demo-doc-2-5", name: "Plaintiff Deposition", type: "transcript" },
      { id: "demo-doc-2-6", name: "Expert Medical Opinion", type: "exhibit" },
    ],
    timeline: [
      { date: "2023-03-12", title: "Accident", description: "Forklift collision in warehouse" },
      { date: "2023-03-12", title: "ER Visit", description: "Plaintiff transported to Memorial Hospital" },
      { date: "2023-03-20", title: "MRI", description: "MRI reveals L4-L5 disc herniation" },
      { date: "2023-05-15", title: "Surgery", description: "Lumbar discectomy performed" },
      { date: "2023-08-01", title: "Complaint Filed", description: "Personal injury lawsuit filed" },
      { date: "2024-02-10", title: "OSHA Report", description: "OSHA inspection report released" },
    ],
    summaryBullets: [
      {
        id: "demo-sb-2-1",
        text: "Plaintiff sustained L4-L5 disc herniation requiring surgical intervention, with ongoing nerve damage documented.",
        citations: [
          { docName: "MRI Report", page: 1, excerpt: "Large central disc herniation at L4-L5 with significant nerve root compression." },
          { docName: "Expert Medical Opinion", page: 4, excerpt: "Patient demonstrates permanent nerve damage with 15% whole person impairment rating." },
        ],
        confidence: "High",
        verified: true,
      },
      {
        id: "demo-sb-2-2",
        text: "OSHA inspection found three safety violations at the facility, including failure to maintain clear aisles.",
        citations: [
          { docName: "OSHA Inspection Report", page: 6, excerpt: "Violation 1: 29 CFR 1910.176(a) - Materials stored in aisles obstructing forklift traffic patterns." },
        ],
        confidence: "High",
        verified: true,
      },
    ],
  },
  {
    id: "demo-matter-3",
    title: "Chen v. TechStart Inc.",
    client: "Linda Chen",
    opposingParty: "TechStart Inc.",
    status: "Active" as const,
    practiceArea: "employment_law" as const,
    templateId: "employment_law",
    isDemo: true,
    summary: "Wrongful termination and gender discrimination case. Plaintiff alleges she was passed over for promotion despite superior performance reviews, then terminated after filing internal HR complaint.",
    documents: [
      { id: "demo-doc-3-1", name: "Complaint", type: "pleading" },
      { id: "demo-doc-3-2", name: "Performance Reviews 2021-2023", type: "exhibit" },
      { id: "demo-doc-3-3", name: "HR Complaint Email", type: "correspondence" },
      { id: "demo-doc-3-4", name: "Termination Letter", type: "correspondence" },
      { id: "demo-doc-3-5", name: "Plaintiff Deposition", type: "transcript" },
    ],
    timeline: [
      { date: "2021-03-01", title: "Hired", description: "Plaintiff hired as Senior Software Engineer" },
      { date: "2022-06-15", title: "Promotion Denied", description: "Male colleague with less experience promoted to Lead" },
      { date: "2023-01-10", title: "HR Complaint", description: "Plaintiff filed internal discrimination complaint" },
      { date: "2023-02-28", title: "Termination", description: "Plaintiff terminated citing 'restructuring'" },
      { date: "2023-05-01", title: "EEOC Charge", description: "Discrimination charge filed with EEOC" },
    ],
    summaryBullets: [
      {
        id: "demo-sb-3-1",
        text: "Plaintiff received 'Exceeds Expectations' ratings for three consecutive years prior to termination.",
        citations: [
          { docName: "Performance Reviews 2021-2023", page: 2, excerpt: "2021 Annual Review: Overall Rating - Exceeds Expectations. 'Linda consistently delivers high-quality code ahead of schedule.'" },
          { docName: "Performance Reviews 2021-2023", page: 5, excerpt: "2022 Annual Review: Overall Rating - Exceeds Expectations. 'A key contributor to the team's success.'" },
        ],
        confidence: "High",
        verified: true,
      },
      {
        id: "demo-sb-3-2",
        text: "Termination occurred 49 days after Plaintiff filed HR complaint alleging gender discrimination.",
        citations: [
          { docName: "HR Complaint Email", page: 1, excerpt: "Sent: January 10, 2023. Subject: Formal Complaint - Gender Discrimination" },
          { docName: "Termination Letter", page: 1, excerpt: "Date: February 28, 2023. Dear Ms. Chen, We regret to inform you that your position has been eliminated due to restructuring." },
        ],
        confidence: "High",
        verified: true,
      },
    ],
  },
];

export const DEMO_LABEL = "Fictional – Demo Only";

export function isDemoMatter(matterId: string): boolean {
  return matterId.startsWith("demo-matter-");
}

export function getDemoMatterById(matterId: string) {
  return DEMO_MATTERS.find(m => m.id === matterId);
}
