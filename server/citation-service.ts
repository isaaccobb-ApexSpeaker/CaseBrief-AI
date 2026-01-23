import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export interface ExtractedCitation {
  citationText: string;
  caseName: string;
  reporter: string;
  volume: string;
  page: string;
  year: string;
  court: string;
  claimedProposition: string;
}

export interface CourtListenerResult {
  found: boolean;
  caseId?: string;
  url?: string;
  caseName?: string;
  court?: string;
  dateFiled?: string;
  snippet?: string;
  holding?: string;
}

export interface VerificationResult {
  citation: ExtractedCitation;
  lookupResult: CourtListenerResult;
  status: "verified" | "not_found" | "misquoted" | "misleading" | "hallucinated";
  confidence: number;
  issues: string[];
}

export async function extractCitations(text: string): Promise<ExtractedCitation[]> {
  const systemPrompt = `You are a legal citation extraction expert. Extract all legal case citations from the provided text.

For each citation, identify:
1. The full citation text as it appears in the document
2. Case name (e.g., "Smith v. Jones")
3. Reporter (e.g., "F.3d", "U.S.", "S.Ct.", "F.Supp.2d")
4. Volume number
5. Starting page number
6. Year of decision
7. Court (if mentioned)
8. The proposition or legal principle the citation is claimed to support (the sentence or claim surrounding the citation)

Return a JSON array of citation objects. If no citations found, return an empty array.

Example output format:
[
  {
    "citationText": "Smith v. Jones, 123 F.3d 456 (9th Cir. 2020)",
    "caseName": "Smith v. Jones",
    "reporter": "F.3d",
    "volume": "123",
    "page": "456",
    "year": "2020",
    "court": "9th Cir.",
    "claimedProposition": "The court held that summary judgment is appropriate when there are no genuine issues of material fact."
  }
]`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Extract all legal case citations from the following text:\n\n${text}` }
    ],
    response_format: { type: "json_object" },
    temperature: 0.1,
  });

  const content = response.choices[0]?.message?.content || "{}";
  
  try {
    const parsed = JSON.parse(content);
    
    if (Array.isArray(parsed)) {
      return parsed;
    }
    
    if (parsed.citations && Array.isArray(parsed.citations)) {
      return parsed.citations;
    }
    
    if (parsed.results && Array.isArray(parsed.results)) {
      return parsed.results;
    }
    
    console.warn("Unexpected citation extraction response format:", content.substring(0, 200));
    return [];
  } catch (parseError) {
    console.error("Failed to parse citation extraction response:", parseError);
    return [];
  }
}

export async function lookupCitation(citation: ExtractedCitation): Promise<CourtListenerResult> {
  const searchQuery = `${citation.caseName} ${citation.volume} ${citation.reporter} ${citation.page}`.trim();
  
  try {
    const response = await fetch(
      `https://www.courtlistener.com/api/rest/v4/search/?q=${encodeURIComponent(searchQuery)}&type=o`,
      {
        headers: {
          "Accept": "application/json",
        },
      }
    );

    if (!response.ok) {
      console.log(`CourtListener API returned ${response.status} - treating as not found`);
      return { found: false };
    }

    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
        found: true,
        caseId: result.cluster_id?.toString() || result.id?.toString(),
        url: result.absolute_url ? `https://www.courtlistener.com${result.absolute_url}` : undefined,
        caseName: result.caseName || result.case_name,
        court: result.court,
        dateFiled: result.dateFiled || result.date_filed,
        snippet: result.snippet,
      };
    }

    return { found: false };
  } catch (error) {
    console.error("CourtListener lookup failed:", error);
    return { found: false };
  }
}

export async function analyzeVerificationResult(
  citation: ExtractedCitation,
  lookupResult: CourtListenerResult
): Promise<{ status: VerificationResult["status"]; confidence: number; issues: string[]; actualHolding?: string }> {
  if (!lookupResult.found) {
    const isClearlyFictional = citation.caseName.toLowerCase().includes("example") ||
      citation.caseName.toLowerCase().includes("hypothetical") ||
      citation.caseName.toLowerCase().includes("doe v. roe");
    
    return {
      status: isClearlyFictional ? "hallucinated" : "not_found",
      confidence: 70,
      issues: ["Case could not be found in legal databases. May be hallucinated or use incorrect citation format."],
    };
  }

  const issues: string[] = [];
  let confidence = 85;

  const citedCaseName = citation.caseName.toLowerCase().replace(/[^a-z]/g, "");
  const foundCaseName = (lookupResult.caseName || "").toLowerCase().replace(/[^a-z]/g, "");
  
  if (citedCaseName && foundCaseName && !citedCaseName.includes(foundCaseName.slice(0, 10)) && !foundCaseName.includes(citedCaseName.slice(0, 10))) {
    issues.push(`Case name mismatch: cited "${citation.caseName}" but found "${lookupResult.caseName}"`);
    confidence -= 20;
  }

  if (lookupResult.snippet && citation.claimedProposition) {
    const claimKeywords = citation.claimedProposition.toLowerCase().split(/\s+/).filter(w => w.length > 4);
    const snippetLower = lookupResult.snippet.toLowerCase();
    const matchCount = claimKeywords.filter(kw => snippetLower.includes(kw)).length;
    const matchRatio = claimKeywords.length > 0 ? matchCount / claimKeywords.length : 0;
    
    if (matchRatio < 0.3 && claimKeywords.length > 3) {
      issues.push("The claimed proposition may not accurately reflect the case holding. Manual review recommended.");
      confidence -= 15;
    }
  }

  let status: VerificationResult["status"] = "verified";
  
  if (issues.length > 0) {
    if (issues.some(i => i.includes("mismatch"))) {
      status = "misleading";
    } else if (issues.some(i => i.includes("proposition"))) {
      status = "misquoted";
    }
  }

  return {
    status,
    confidence: Math.max(confidence, 50),
    issues,
    actualHolding: lookupResult.snippet,
  };
}

export async function verifyCitation(citation: ExtractedCitation): Promise<VerificationResult> {
  const lookupResult = await lookupCitation(citation);
  const analysis = await analyzeVerificationResult(citation, lookupResult);
  
  return {
    citation,
    lookupResult,
    status: analysis.status,
    confidence: analysis.confidence,
    issues: analysis.issues,
  };
}

export async function verifyCitations(
  citations: ExtractedCitation[],
  onProgress?: (current: number, total: number, result: VerificationResult) => void
): Promise<VerificationResult[]> {
  const results: VerificationResult[] = [];
  
  for (let i = 0; i < citations.length; i++) {
    const result = await verifyCitation(citations[i]);
    results.push(result);
    
    if (onProgress) {
      onProgress(i + 1, citations.length, result);
    }
    
    if (i < citations.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }
  
  return results;
}
