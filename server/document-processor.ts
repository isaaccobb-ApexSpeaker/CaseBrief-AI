import { jobQueue } from "./job-queue";
import { cacheManager } from "./cache";
import { costControl } from "./cost-control";
import { db } from "./db";
import { documents, documentChunks, processingJobs } from "@shared/schema";
import type { ProcessingJob } from "@shared/schema";
import { eq } from "drizzle-orm";

interface ProcessDocumentParams {
  documentId: string;
  matterId: string;
  organizationId: string;
  extractText?: boolean;
  generateSummary?: boolean;
  extractTimeline?: boolean;
  generateEmbeddings?: boolean;
}

class DocumentProcessor {
  async processDocument(params: ProcessDocumentParams): Promise<string[]> {
    const jobIds: string[] = [];

    const [document] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, params.documentId))
      .limit(1);

    if (!document) {
      throw new Error("Document not found");
    }

    const sizeValidation = costControl.validateDocumentSize(document.fileSize || 0);
    if (!sizeValidation.valid) {
      throw new Error(sizeValidation.reason);
    }

    const priority = 5;

    if (params.extractText !== false) {
      const job = await jobQueue.enqueue({
        documentId: params.documentId,
        matterId: params.matterId,
        type: "extract_text",
        priority,
        metadata: { organizationId: params.organizationId },
      });
      jobIds.push(job.id);
    }

    if (params.generateSummary) {
      const job = await jobQueue.enqueue({
        documentId: params.documentId,
        matterId: params.matterId,
        type: "generate_summary",
        priority: priority - 1,
        metadata: { organizationId: params.organizationId },
      });
      jobIds.push(job.id);
    }

    if (params.extractTimeline) {
      const job = await jobQueue.enqueue({
        documentId: params.documentId,
        matterId: params.matterId,
        type: "extract_timeline",
        priority: priority - 1,
        metadata: { organizationId: params.organizationId },
      });
      jobIds.push(job.id);
    }

    if (params.generateEmbeddings) {
      const job = await jobQueue.enqueue({
        documentId: params.documentId,
        matterId: params.matterId,
        type: "generate_embeddings",
        priority: priority - 2,
        metadata: { organizationId: params.organizationId },
      });
      jobIds.push(job.id);
    }

    return jobIds;
  }

  async extractTextFromDocument(job: ProcessingJob): Promise<any> {
    const [document] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, job.documentId))
      .limit(1);

    if (!document) {
      throw new Error("Document not found");
    }

    await jobQueue.updateProgress(job.id, 20, 30);

    const ocrDecision = costControl.shouldPerformOcr(
      document.mimeType || "application/pdf",
      !!document.extractedText
    );

    if (!ocrDecision.shouldOcr) {
      console.log(`Skipping OCR: ${ocrDecision.reason}`);
      return { 
        text: document.extractedText || "Mock extracted text",
        reason: ocrDecision.reason,
      };
    }

    await jobQueue.updateProgress(job.id, 50, 15);

    const mockExtractedText = `Mock extracted text from ${document.name}. In a real implementation, this would call an OCR service or PDF parser.`;

    await jobQueue.updateProgress(job.id, 80, 5);

    await db
      .update(documents)
      .set({
        extractedText: mockExtractedText,
        processedAt: new Date(),
      })
      .where(eq(documents.id, job.documentId));

    await jobQueue.trackCost({
      organizationId: (job.metadata as any).organizationId,
      documentId: job.documentId,
      operation: "extract_text",
      tokensUsed: 0,
      cost: 0,
      savedBy: ocrDecision.reason,
    });

    return { text: mockExtractedText };
  }

  async generateSummaryForDocument(job: ProcessingJob): Promise<any> {
    const [document] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, job.documentId))
      .limit(1);

    if (!document?.extractedText) {
      throw new Error("Document text not extracted yet");
    }

    const cacheKey = cacheManager.generateKey("summary", job.documentId);
    const cached = await cacheManager.get(cacheKey);
    
    if (cached) {
      await jobQueue.trackCost({
        organizationId: (job.metadata as any).organizationId,
        documentId: job.documentId,
        operation: "summary",
        tokensUsed: 0,
        cost: 0,
        savedBy: "cache_hit",
      });

      return cached;
    }

    await jobQueue.updateProgress(job.id, 30, 20);

    const tokenCount = costControl.estimateTokenCount(document.extractedText);
    const { estimatedCost } = await costControl.estimateCost({
      operation: "summary",
      tokenCount,
    });

    await jobQueue.updateProgress(job.id, 60, 10);

    const mockSummary = {
      bullets: [
        { text: "Key finding from document", citation: { page: 1 } },
        { text: "Important date mentioned", citation: { page: 2 } },
      ],
      confidence: "High",
    };

    await jobQueue.updateProgress(job.id, 90, 2);

    await cacheManager.set(cacheKey, mockSummary, { ttl: 3600 });

    await jobQueue.trackCost({
      organizationId: (job.metadata as any).organizationId,
      documentId: job.documentId,
      operation: "summary",
      tokensUsed: tokenCount,
      cost: estimatedCost,
    });

    return mockSummary;
  }

  async extractTimelineFromDocument(job: ProcessingJob): Promise<any> {
    const [document] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, job.documentId))
      .limit(1);

    if (!document?.extractedText) {
      throw new Error("Document text not extracted yet");
    }

    await jobQueue.updateProgress(job.id, 40, 15);

    const mockTimeline = [
      { date: "2024-01-15", event: "Initial consultation", source: document.name },
      { date: "2024-02-20", event: "Documents filed", source: document.name },
    ];

    await jobQueue.updateProgress(job.id, 90, 2);

    return { timeline: mockTimeline };
  }

  async generateEmbeddingsForDocument(job: ProcessingJob): Promise<any> {
    const [document] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, job.documentId))
      .limit(1);

    if (!document?.extractedText) {
      throw new Error("Document text not extracted yet");
    }

    await jobQueue.updateProgress(job.id, 20, 40);

    const chunks = costControl.chunkText(document.extractedText, job.documentId);

    const { uniqueChunks, duplicateCount } = await costControl.deduplicateChunks(
      chunks,
      job.documentId
    );

    if (duplicateCount > 0) {
      console.log(`Skipped ${duplicateCount} duplicate chunks`);
      await jobQueue.trackCost({
        organizationId: (job.metadata as any).organizationId,
        documentId: job.documentId,
        operation: "embedding",
        tokensUsed: 0,
        cost: 0,
        savedBy: "deduplication",
      });
    }

    await jobQueue.updateProgress(job.id, 50, 20);

    for (let i = 0; i < uniqueChunks.length; i++) {
      const { content, hash, index } = uniqueChunks[i];

      const mockEmbedding = Array(1536).fill(0).map(() => Math.random());

      await db.insert(documentChunks).values({
        documentId: job.documentId,
        chunkIndex: index,
        content,
        contentHash: hash,
        tokenCount: costControl.estimateTokenCount(content),
        embedding: JSON.stringify(mockEmbedding),
      });

      const progress = 50 + Math.floor((i / uniqueChunks.length) * 40);
      await jobQueue.updateProgress(job.id, progress, Math.ceil((uniqueChunks.length - i) * 0.5));
    }

    return { chunksCreated: uniqueChunks.length, duplicatesSkipped: duplicateCount };
  }
}

export const documentProcessor = new DocumentProcessor();

jobQueue.registerHandler("extract_text", (job) => 
  documentProcessor.extractTextFromDocument(job)
);

jobQueue.registerHandler("generate_summary", (job) =>
  documentProcessor.generateSummaryForDocument(job)
);

jobQueue.registerHandler("extract_timeline", (job) =>
  documentProcessor.extractTimelineFromDocument(job)
);

jobQueue.registerHandler("generate_embeddings", (job) =>
  documentProcessor.generateEmbeddingsForDocument(job)
);
