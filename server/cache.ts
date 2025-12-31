import { db } from "./db";
import { cache, documentChunks } from "@shared/schema";
import { eq, lt } from "drizzle-orm";
import crypto from "crypto";

interface CacheOptions {
  ttl?: number; // Time to live in seconds
  metadata?: any;
}

class CacheManager {
  private memoryCache: Map<string, { value: any; expiresAt: number }> = new Map();

  async get<T = any>(key: string): Promise<T | null> {
    const memoryCached = this.memoryCache.get(key);
    if (memoryCached && memoryCached.expiresAt > Date.now()) {
      return memoryCached.value as T;
    }

    const [cached] = await db
      .select()
      .from(cache)
      .where(eq(cache.key, key))
      .limit(1);

    if (!cached) return null;

    if (cached.expiresAt && cached.expiresAt < new Date()) {
      await this.delete(key);
      return null;
    }

    this.memoryCache.set(key, {
      value: cached.value,
      expiresAt: cached.expiresAt ? cached.expiresAt.getTime() : Infinity,
    });

    return cached.value as T;
  }

  async set(key: string, value: any, options: CacheOptions = {}): Promise<void> {
    const expiresAt = options.ttl
      ? new Date(Date.now() + options.ttl * 1000)
      : null;

    await db
      .insert(cache)
      .values({
        key,
        value,
        expiresAt,
        metadata: options.metadata,
      })
      .onConflictDoUpdate({
        target: cache.key,
        set: {
          value,
          expiresAt,
          metadata: options.metadata,
        },
      });

    this.memoryCache.set(key, {
      value,
      expiresAt: expiresAt ? expiresAt.getTime() : Infinity,
    });
  }

  async delete(key: string): Promise<void> {
    await db.delete(cache).where(eq(cache.key, key));
    this.memoryCache.delete(key);
  }

  async clearExpired(): Promise<void> {
    const now = new Date();
    await db.delete(cache).where(lt(cache.expiresAt, now));

    const toDelete: string[] = [];
    this.memoryCache.forEach((value, key) => {
      if (value.expiresAt < Date.now()) {
        toDelete.push(key);
      }
    });
    toDelete.forEach(key => this.memoryCache.delete(key));
  }

  async has(key: string): Promise<boolean> {
    const value = await this.get(key);
    return value !== null;
  }

  generateKey(...parts: string[]): string {
    return parts.join(":");
  }

  hashContent(content: string): string {
    return crypto.createHash("sha256").update(content).digest("hex");
  }

  async getCachedEmbedding(documentId: string, chunkIndex: number): Promise<number[] | null> {
    const [chunk] = await db
      .select()
      .from(documentChunks)
      .where(eq(documentChunks.documentId, documentId))
      .limit(1);

    if (!chunk?.embedding) return null;

    return JSON.parse(chunk.embedding);
  }

  async cacheEmbedding(
    documentId: string,
    chunkIndex: number,
    embedding: number[]
  ): Promise<void> {
    await db
      .update(documentChunks)
      .set({ embedding: JSON.stringify(embedding) })
      .where(eq(documentChunks.documentId, documentId));
  }

  getMemoryCacheStats() {
    return {
      size: this.memoryCache.size,
      keys: Array.from(this.memoryCache.keys()),
    };
  }
}

export const cacheManager = new CacheManager();

setInterval(() => {
  cacheManager.clearExpired().catch(console.error);
}, 1000 * 60 * 10); // Clean up every 10 minutes
