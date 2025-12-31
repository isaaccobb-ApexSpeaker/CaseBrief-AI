# CaseBrief AI - Document Processing Optimization Guide

## Overview

This guide explains the optimized document processing system with streaming progress updates, parallel processing, caching, and cost controls.

## Architecture Components

### 1. Database Schema (`shared/schema.ts`)

**New Tables:**
- `processingJobs` - Tracks async processing jobs with status, progress, ETA, and retry logic
- `documentChunks` - Stores document chunks with embeddings for RAG retrieval
- `cache` - In-memory and persistent caching for API results
- `costTracking` - Monitors and logs processing costs per organization

**Key Features:**
- Job status tracking: `queued`, `processing`, `completed`, `failed`, `retry`, `dead_letter`
- Progress tracking (0-100%) with estimated time remaining
- Automatic retry logic with configurable max retries
- Support for multiple job types: text extraction, summary generation, timeline extraction, contradiction detection, embeddings

### 2. WebSocket Server (`server/websocket.ts`)

**Purpose:** Real-time progress streaming to frontend clients

**Features:**
- WebSocket connection at `/ws` endpoint
- Client authentication with userId and organizationId
- Progress updates broadcast to all clients in the same organization
- Automatic reconnection handling

**Usage:**
```typescript
// Server-side: Send progress update
wsManager.sendProgressUpdate(organizationId, {
  documentId: "doc-123",
  jobId: "job-456",
  status: "processing",
  progress: 45,
  estimatedTimeRemaining: 30,
  message: "Extracting text...",
});

// Client-side: Listen for updates
const { progress, isConnected } = useDocumentProgress();
```

### 3. Job Queue (`server/job-queue.ts`)

**Purpose:** Manage parallel processing with retry logic and dead-letter queue

**Configuration:**
- `maxConcurrent`: Number of jobs to process in parallel (default: 3)
- `retryDelayMs`: Delay before retrying failed jobs (default: 5000ms)
- `maxRetries`: Maximum retry attempts (default: 3)

**Features:**
- **Parallel Processing**: Processes up to 3 jobs concurrently
- **Priority Queue**: Higher priority jobs (1-10) processed first
- **Automatic Retry**: Failed jobs retry up to 3 times before dead-letter
- **Progress Streaming**: Real-time updates via WebSocket
- **Cost Tracking**: Logs processing costs to `costTracking` table

**Job Lifecycle:**
1. Job created with status `queued`
2. Job picked up by worker → status `processing`
3. On success → status `completed` with result
4. On failure → status `retry` (if retries remain) or `dead_letter`

**Usage:**
```typescript
// Register a job handler
jobQueue.registerHandler("extract_text", async (job) => {
  // Process the document
  await jobQueue.updateProgress(job.id, 50, 15); // 50%, 15s remaining
  return { text: "extracted text" };
});

// Enqueue a job
await jobQueue.enqueue({
  documentId: "doc-123",
  matterId: "matter-456",
  type: "extract_text",
  priority: 5,
  metadata: { organizationId: "org-789" },
});
```

### 4. Caching Layer (`server/cache.ts`)

**Purpose:** Cache embeddings and API results to reduce costs

**Features:**
- **Two-tier cache**: In-memory (fast) + PostgreSQL (persistent)
- **TTL support**: Automatic expiration of cached items
- **Content hashing**: SHA-256 hashing for deduplication
- **Embedding cache**: Store and retrieve document embeddings

**Cost Savings:**
- Cache hits avoid expensive API calls
- Deduplication prevents reprocessing identical content
- 10-minute auto-cleanup of expired cache entries

**Usage:**
```typescript
// Cache a summary
const key = cacheManager.generateKey("summary", documentId);
await cacheManager.set(key, summaryData, { ttl: 3600 }); // 1 hour

// Retrieve from cache
const cached = await cacheManager.get(key);
if (cached) {
  // Use cached data, track cost savings
  await jobQueue.trackCost({
    organizationId,
    operation: "summary",
    cost: 0,
    savedBy: "cache_hit",
  });
}
```

### 5. Cost Control (`server/cost-control.ts`)

**Purpose:** Minimize processing costs through intelligent optimization

**Features:**

#### Chunking with Limits
```typescript
const chunks = costControl.chunkText(text, documentId);
// - Max 2000 characters per chunk
// - 200 character overlap for context
// - Max 500 chunks per document (prevents runaway costs)
```

#### Content Deduplication
```typescript
const { uniqueChunks, duplicateCount } = await costControl.deduplicateChunks(chunks, documentId);
// Skips processing of duplicate content via SHA-256 hashing
```

#### Conditional OCR
```typescript
const { shouldOcr, reason } = costControl.shouldPerformOcr(mimeType, hasExtractedText);
// Skip OCR for:
// - Documents with existing text
// - Native text formats (PDF with text layer)
// - Image types that don't need OCR
```

#### Cost Estimation
```typescript
const { estimatedCost } = await costControl.estimateCost({
  operation: "summary",
  tokenCount: 5000,
});
// Returns estimated cost in cents
```

#### Parallel Processing
```typescript
const results = await costControl.processInParallel(
  items,
  async (item) => processItem(item),
  3 // concurrency
);
```

### 6. Document Processor (`server/document-processor.ts`)

**Purpose:** Orchestrate multi-step document processing pipeline

**Processing Pipeline:**
1. **Text Extraction** (priority 5)
   - Check if OCR needed
   - Extract text from PDF/document
   - Store in `documents.extractedText`

2. **Summary Generation** (priority 4)
   - Check cache first
   - Generate AI summary with citations
   - Cache result for 1 hour

3. **Timeline Extraction** (priority 4)
   - Extract dates and events
   - Create timeline entries

4. **Embedding Generation** (priority 3)
   - Chunk document text
   - Deduplicate chunks
   - Generate embeddings for RAG

**Usage:**
```typescript
const jobIds = await documentProcessor.processDocument({
  documentId: "doc-123",
  matterId: "matter-456",
  organizationId: "org-789",
  extractText: true,
  generateSummary: true,
  extractTimeline: true,
  generateEmbeddings: true,
});
// Returns array of job IDs for tracking
```

## API Endpoints

### Process Document
```
POST /api/documents/:documentId/process
Body: {
  matterId: string,
  extractText?: boolean,
  generateSummary?: boolean,
  extractTimeline?: boolean,
  generateEmbeddings?: boolean
}
Response: { jobIds: string[], message: string }
```

### Get Job Status
```
GET /api/jobs/:jobId
Response: ProcessingJob {
  id, documentId, matterId, type, status, progress,
  estimatedTimeRemaining, result, error, retryCount, ...
}
```

### Get Document Jobs
```
GET /api/documents/:documentId/jobs
Response: ProcessingJob[]
```

## Frontend Integration

### 1. WebSocket Hook (`client/src/hooks/use-document-progress.ts`)

```typescript
const { progress, isConnected } = useDocumentProgress();
// progress: { [documentId]: ProgressUpdate }
// isConnected: boolean
```

**Features:**
- Auto-connect WebSocket on mount
- Authenticate with user credentials
- Real-time progress updates
- Auto-cleanup completed jobs after 5s

### 2. Progress Component (`client/src/components/document/ProcessingProgress.tsx`)

```tsx
<ProcessingProgress />
```

**Displays:**
- Real-time progress bars (0-100%)
- Status badges (queued, processing, completed, failed)
- Estimated time remaining
- Error messages for failed jobs
- Connection status indicator

## Performance Optimizations

### 1. Streaming Progress Updates
- WebSocket broadcasts progress every few seconds
- No polling required - push-based updates
- Reduced server load and latency

### 2. Parallel Processing
- Process 3 documents concurrently
- Independent jobs don't block each other
- Configurable concurrency limit

### 3. Intelligent Caching
- Two-tier cache (memory + database)
- Cache summaries for 1 hour
- Store embeddings permanently
- Track cache hit rate for cost analysis

### 4. Cost Controls
- **Chunk limits**: Max 500 chunks per document
- **Deduplication**: SHA-256 hashing to skip duplicates
- **Conditional OCR**: Only when necessary
- **Token estimation**: Predict costs before processing

### 5. Retry Logic
- Automatic retry on transient failures
- Exponential backoff (5s delay)
- Dead-letter queue for permanent failures
- Prevents data loss from temporary issues

## Cost Tracking

Every operation logs to `costTracking` table:
```typescript
{
  organizationId: "org-123",
  documentId: "doc-456",
  operation: "summary",
  tokensUsed: 5000,
  cost: 15, // cents
  savedBy: "cache_hit" | "deduplication" | "skip_ocr",
  timestamp: Date
}
```

**Query total costs:**
```sql
SELECT SUM(cost) FROM cost_tracking 
WHERE organization_id = 'org-123' 
AND timestamp > NOW() - INTERVAL '1 month';
```

## Example: Processing a Document

```typescript
// 1. Upload document to object storage
const uploadedFile = await uploadToObjectStorage(file);

// 2. Create document metadata
const document = await fetch("/api/matters/matter-123/documents", {
  method: "POST",
  body: JSON.stringify({
    name: file.name,
    type: "transcript",
    objectPath: uploadedFile.path,
    fileSize: file.size,
    mimeType: file.type,
  }),
}).then(r => r.json());

// 3. Trigger processing
const { jobIds } = await fetch(`/api/documents/${document.id}/process`, {
  method: "POST",
  body: JSON.stringify({
    matterId: "matter-123",
    extractText: true,
    generateSummary: true,
    extractTimeline: true,
    generateEmbeddings: true,
  }),
}).then(r => r.json());

// 4. Monitor progress via WebSocket
// The ProcessingProgress component automatically displays updates
```

## Monitoring & Debugging

### Check Job Status
```typescript
const job = await fetch(`/api/jobs/${jobId}`).then(r => r.json());
console.log({
  status: job.status,
  progress: job.progress,
  eta: job.estimatedTimeRemaining,
  error: job.error,
  retries: job.retryCount,
});
```

### View Cache Stats
```typescript
const stats = cacheManager.getMemoryCacheStats();
console.log(`Cache size: ${stats.size} items`);
```

### Track Costs
```sql
SELECT operation, SUM(cost) as total_cost, COUNT(*) as count,
       SUM(CASE WHEN saved_by IS NOT NULL THEN 1 ELSE 0 END) as saves
FROM cost_tracking
WHERE organization_id = 'org-123'
GROUP BY operation;
```

## Best Practices

1. **Always cache expensive operations** (summaries, embeddings)
2. **Set appropriate TTL** for cached data (1 hour for summaries)
3. **Monitor job queue length** to detect processing bottlenecks
4. **Track cost savings** from cache hits and deduplication
5. **Handle WebSocket reconnection** in production
6. **Set chunk limits** to prevent runaway token usage
7. **Use priority queuing** for time-sensitive operations
8. **Monitor dead-letter queue** for recurring failures

## Future Enhancements

- [ ] Add rate limiting per organization
- [ ] Implement job cancellation
- [ ] Add bulk processing API
- [ ] Create cost dashboards
- [ ] Add webhook notifications for job completion
- [ ] Implement vector similarity search for RAG
- [ ] Add job scheduling (process at specific time)
- [ ] Implement job dependencies (job B runs after job A)
