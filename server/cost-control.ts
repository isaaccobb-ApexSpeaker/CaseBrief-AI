import { cacheManager } from "./cache";
import { db } from "./db";
import { documentChunks } from "@shared/schema";
import { eq } from "drizzle-orm";

interface ChunkingConfig {
  maxChunkSize: number; // characters
  overlap: number; // characters
  maxChunksPerDocument: number;
}

interface CostLimits {
  maxTokensPerRequest: number;
  maxDocumentSizeBytes: number;
  skipOcrForTypes: string[];
}

const DEFAULT_CONFIG: ChunkingConfig = {
  maxChunkSize: 2000,
  overlap: 200,
  maxChunksPerDocument: 500,
};

const DEFAULT_LIMITS: CostLimits = {
  maxTokensPerRequest: 100000,
  maxDocumentSizeBytes: 50 * 1024 * 1024, // 50MB
  skipOcrForTypes: ["image/jpeg", "image/png", "image/gif"],
};

class CostControl {
  private config: ChunkingConfig;
  private limits: CostLimits;

  constructor(config?: Partial<ChunkingConfig>, limits?: Partial<CostLimits>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.limits = { ...DEFAULT_LIMITS, ...limits };
  }

  chunkText(text: string, documentId?: string): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + this.config.maxChunkSize, text.length);
      const chunk = text.slice(start, end);
      
      if (chunks.length >= this.config.maxChunksPerDocument) {
        console.warn(`Document exceeded max chunks (${this.config.maxChunksPerDocument}). Truncating.`);
        break;
      }

      chunks.push(chunk);
      start = end - this.config.overlap;
    }

    return chunks;
  }

  async deduplicateChunks(chunks: string[], documentId: string): Promise<{
    uniqueChunks: Array<{ content: string; hash: string; index: number }>;
    duplicateCount: number;
  }> {
    const seenHashes = new Set<string>();
    const uniqueChunks: Array<{ content: string; hash: string; index: number }> = [];
    let duplicateCount = 0;

    const existingChunks = await db
      .select()
      .from(documentChunks)
      .where(eq(documentChunks.documentId, documentId));

    existingChunks.forEach(chunk => {
      seenHashes.add(chunk.contentHash);
    });

    chunks.forEach((content, index) => {
      const hash = cacheManager.hashContent(content);

      if (seenHashes.has(hash)) {
        duplicateCount++;
        return;
      }

      seenHashes.add(hash);
      uniqueChunks.push({ content, hash, index });
    });

    return { uniqueChunks, duplicateCount };
  }

  shouldPerformOcr(mimeType: string, hasExtractedText: boolean): {
    shouldOcr: boolean;
    reason: string;
  } {
    if (hasExtractedText) {
      return { shouldOcr: false, reason: "Text already extracted" };
    }

    if (this.limits.skipOcrForTypes.includes(mimeType)) {
      return { shouldOcr: false, reason: "OCR skipped for image type" };
    }

    if (mimeType.startsWith("text/") || mimeType === "application/pdf") {
      return { shouldOcr: false, reason: "Native text extraction available" };
    }

    return { shouldOcr: true, reason: "OCR required" };
  }

  estimateTokenCount(text: string): number {
    return Math.ceil(text.length / 4);
  }

  validateDocumentSize(sizeBytes: number): {
    valid: boolean;
    reason?: string;
  } {
    if (sizeBytes > this.limits.maxDocumentSizeBytes) {
      return {
        valid: false,
        reason: `Document size (${(sizeBytes / 1024 / 1024).toFixed(2)}MB) exceeds limit (${this.limits.maxDocumentSizeBytes / 1024 / 1024}MB)`,
      };
    }

    return { valid: true };
  }

  async estimateCost(params: {
    operation: "summary" | "embedding" | "ocr" | "timeline";
    tokenCount: number;
  }): Promise<{ estimatedCost: number; costBreakdown: Record<string, number | string> }> {
    const pricing = {
      summary: 0.00003, // $0.03 per 1K tokens (GPT-4)
      embedding: 0.00002, // $0.02 per 1K tokens
      ocr: 0.001, // $1 per 1K tokens
      timeline: 0.00003,
    };

    const costPerToken = pricing[params.operation] / 1000;
    const estimatedCost = params.tokenCount * costPerToken;

    return {
      estimatedCost: Math.ceil(estimatedCost * 100), // in cents
      costBreakdown: {
        tokens: params.tokenCount,
        costPerToken,
        operation: params.operation,
      },
    };
  }

  async checkAndSaveCost(params: {
    organizationId: string;
    operation: string;
    tokensUsed: number;
    savedBy?: string;
  }): Promise<{ cost: number; saved: boolean }> {
    const { estimatedCost } = await this.estimateCost({
      operation: params.operation as any,
      tokenCount: params.tokensUsed,
    });

    return {
      cost: estimatedCost,
      saved: !!params.savedBy,
    };
  }

  createBatchProcessor<T>(
    items: T[],
    batchSize: number = 10
  ): Array<T[]> {
    const batches: Array<T[]> = [];
    
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }

    return batches;
  }

  async processInParallel<T, R>(
    items: T[],
    processor: (item: T) => Promise<R>,
    concurrency: number = 3
  ): Promise<R[]> {
    const results: R[] = [];
    const executing: Promise<void>[] = [];

    for (const item of items) {
      const promise = processor(item).then(result => {
        results.push(result);
      });

      executing.push(promise);

      if (executing.length >= concurrency) {
        await Promise.race(executing);
        executing.splice(
          executing.findIndex(p => p === promise),
          1
        );
      }
    }

    await Promise.all(executing);
    return results;
  }
}

export const costControl = new CostControl();
