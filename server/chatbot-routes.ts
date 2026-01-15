import type { Express, Request, Response } from "express";
import OpenAI from "openai";
import { db } from "./db";
import { conversations, messages } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const SYSTEM_PROMPT = `You are a helpful assistant for CaseBrief AI, a legal technology platform that helps attorneys and paralegals automatically summarize legal case files with citations.

Key features of CaseBrief AI:
- Automated case summarization with citations linking back to source documents
- Timeline extraction from case files
- Entity extraction (people, organizations, dates)
- Contradiction detection across documents
- Evidence mapping

Pricing plans:
- Solo: $199/month or $1,908/year (save $480) - For individual practitioners
- Firm: $499/month or $4,788/year (save $1,200) - For small to mid-size firms
- Firm Plus: $15,000/year (annual only) - For larger firms with custom needs

Practice areas supported: Family Law, Civil Litigation, Personal Injury, Employment Law

Be helpful, professional, and concise. If users have specific legal questions, remind them that you can't provide legal advice, but you can explain how CaseBrief AI can help with their case analysis workflow.

For support inquiries, direct them to support@casebriefai.net.`;

export function registerChatbotRoutes(app: Express): void {
  // Create new conversation
  app.post("/api/chatbot/conversations", async (req: Request, res: Response) => {
    try {
      const { title } = req.body;
      const [conversation] = await db.insert(conversations).values({ title: title || "Website Chat" }).returning();
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  // Send message and get AI response (streaming)
  app.post("/api/chatbot/conversations/:id/messages", async (req: Request, res: Response) => {
    try {
      const conversationId = req.params.id;
      const { content } = req.body;

      if (!content || typeof content !== "string") {
        return res.status(400).json({ error: "Content is required" });
      }

      // Save user message
      await db.insert(messages).values({ conversationId, role: "user", content });

      // Get conversation history for context
      const existingMessages = await db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
      const chatMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        { role: "system", content: SYSTEM_PROMPT },
        ...existingMessages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      // Set up SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      // Stream response from OpenAI
      const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: chatMessages,
        stream: true,
        max_tokens: 1024,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const deltaContent = chunk.choices[0]?.delta?.content || "";
        if (deltaContent) {
          fullResponse += deltaContent;
          res.write(`data: ${JSON.stringify({ content: deltaContent })}\n\n`);
        }
      }

      // Save assistant message
      await db.insert(messages).values({ conversationId, role: "assistant", content: fullResponse });

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });
}
