import { db } from "./db";
import { processingJobs, costTracking } from "@shared/schema";
import type { ProcessingJob, InsertProcessingJob } from "@shared/schema";
import { eq, and, or, asc } from "drizzle-orm";
import { wsManager } from "./websocket";

interface JobHandler {
  (job: ProcessingJob): Promise<any>;
}

interface JobConfig {
  maxConcurrent?: number;
  retryDelayMs?: number;
  maxRetries?: number;
}

class JobQueue {
  private handlers: Map<string, JobHandler> = new Map();
  private isProcessing = false;
  private activeJobs: Set<string> = new Set();
  private config: Required<JobConfig>;

  constructor(config: JobConfig = {}) {
    this.config = {
      maxConcurrent: config.maxConcurrent || 3,
      retryDelayMs: config.retryDelayMs || 5000,
      maxRetries: config.maxRetries || 3,
    };
  }

  registerHandler(type: string, handler: JobHandler) {
    this.handlers.set(type, handler);
  }

  async enqueue(job: InsertProcessingJob): Promise<ProcessingJob> {
    const [createdJob] = await db.insert(processingJobs).values({
      ...job,
      maxRetries: job.maxRetries ?? this.config.maxRetries,
    }).returning();

    this.startProcessing();
    
    return createdJob;
  }

  async startProcessing() {
    if (this.isProcessing) return;
    
    this.isProcessing = true;

    while (true) {
      if (this.activeJobs.size >= this.config.maxConcurrent) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }

      const jobs = await db
        .select()
        .from(processingJobs)
        .where(
          or(
            eq(processingJobs.status, "queued"),
            eq(processingJobs.status, "retry")
          )
        )
        .orderBy(asc(processingJobs.priority), asc(processingJobs.createdAt))
        .limit(this.config.maxConcurrent - this.activeJobs.size);

      if (jobs.length === 0) {
        this.isProcessing = false;
        break;
      }

      for (const job of jobs) {
        this.processJob(job);
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  private async processJob(job: ProcessingJob) {
    this.activeJobs.add(job.id);

    const handler = this.handlers.get(job.type);
    if (!handler) {
      console.error(`No handler registered for job type: ${job.type}`);
      await this.markJobFailed(job.id, "No handler registered");
      this.activeJobs.delete(job.id);
      return;
    }

    try {
      await db
        .update(processingJobs)
        .set({ 
          status: "processing", 
          startedAt: new Date(),
        })
        .where(eq(processingJobs.id, job.id));

      this.sendProgressUpdate(job, "processing", 10);

      const result = await handler(job);

      await db
        .update(processingJobs)
        .set({
          status: "completed",
          progress: 100,
          result,
          completedAt: new Date(),
        })
        .where(eq(processingJobs.id, job.id));

      this.sendProgressUpdate(job, "completed", 100);
      
    } catch (error: any) {
      console.error(`Job ${job.id} failed:`, error);

      const shouldRetry = job.retryCount < job.maxRetries;

      if (shouldRetry) {
        await db
          .update(processingJobs)
          .set({
            status: "retry",
            retryCount: job.retryCount + 1,
            error: error.message,
          })
          .where(eq(processingJobs.id, job.id));

        setTimeout(() => this.startProcessing(), this.config.retryDelayMs);
        
      } else {
        await this.markJobFailed(job.id, error.message);
      }
    } finally {
      this.activeJobs.delete(job.id);
    }
  }

  private async markJobFailed(jobId: string, error: string) {
    await db
      .update(processingJobs)
      .set({
        status: "dead_letter",
        error,
        completedAt: new Date(),
      })
      .where(eq(processingJobs.id, jobId));

    const [job] = await db
      .select()
      .from(processingJobs)
      .where(eq(processingJobs.id, jobId))
      .limit(1);

    if (job) {
      this.sendProgressUpdate(job, "failed", job.progress, error);
    }
  }

  private sendProgressUpdate(
    job: ProcessingJob,
    status: "queued" | "processing" | "completed" | "failed",
    progress: number,
    error?: string
  ) {
    const update = {
      documentId: job.documentId,
      jobId: job.id,
      status,
      progress,
      estimatedTimeRemaining: job.estimatedTimeRemaining || undefined,
      message: this.getStatusMessage(status, job.type),
      error,
    };

    const orgId = job.metadata as { organizationId?: string } | null;
    if (orgId?.organizationId) {
      wsManager.sendProgressUpdate(orgId.organizationId, update);
    }
  }

  private getStatusMessage(status: string, jobType: string): string {
    const typeLabels: Record<string, string> = {
      extract_text: "Extracting text",
      generate_summary: "Generating summary",
      extract_timeline: "Building timeline",
      detect_contradictions: "Detecting contradictions",
      generate_embeddings: "Creating embeddings",
    };

    const label = typeLabels[jobType] || "Processing";

    switch (status) {
      case "queued":
        return `${label} queued...`;
      case "processing":
        return `${label} in progress...`;
      case "completed":
        return `${label} completed`;
      case "failed":
        return `${label} failed`;
      default:
        return label;
    }
  }

  async updateProgress(jobId: string, progress: number, estimatedTimeRemaining?: number) {
    await db
      .update(processingJobs)
      .set({ progress, estimatedTimeRemaining })
      .where(eq(processingJobs.id, jobId));

    const [job] = await db
      .select()
      .from(processingJobs)
      .where(eq(processingJobs.id, jobId))
      .limit(1);

    if (job) {
      this.sendProgressUpdate(job, "processing", progress);
    }
  }

  async trackCost(params: {
    organizationId: string;
    documentId?: string;
    operation: string;
    tokensUsed?: number;
    cost: number;
    savedBy?: string;
    metadata?: any;
  }) {
    await db.insert(costTracking).values(params);
  }
}

export const jobQueue = new JobQueue({
  maxConcurrent: 3,
  retryDelayMs: 5000,
  maxRetries: 3,
});
