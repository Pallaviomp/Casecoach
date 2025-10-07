import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateHint, generateFeedback, generatePerformanceAnalysis } from "./openai";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Initialize database (seed cases)
  app.post("/api/init", async (req, res) => {
    try {
      await storage.seedCases();
      res.json({ success: true, message: "Database initialized" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Get all cases
  app.get("/api/cases", async (req, res) => {
    try {
      const cases = await storage.getAllCases();
      res.json(cases);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get specific case
  app.get("/api/cases/:id", async (req, res) => {
    try {
      const caseData = await storage.getCaseById(req.params.id);
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(caseData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Start a new case session
  app.post("/api/sessions/start", async (req, res) => {
    try {
      const { caseId } = req.body;
      const caseData = await storage.getCaseById(caseId);
      
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }

      const session = await storage.createSession({
        caseId,
        startedAt: new Date().toISOString(),
        completedAt: null,
        status: "in_progress",
        messages: [
          {
            role: "system",
            content: `Welcome! You're about to work on: ${caseData.title}. I'm your AI consultant assistant. I'll provide hints and feedback as you analyze this case. Feel free to share your thoughts, ask questions, or request hints at any time.`,
            timestamp: new Date().toISOString(),
          }
        ],
        performance: null,
      });

      res.json({ sessionId: session.id });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get session details
  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSessionById(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Send message and get AI feedback
  app.post("/api/sessions/message", async (req, res) => {
    try {
      const { sessionId, message } = req.body;
      
      const session = await storage.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const caseData = await storage.getCaseById(session.caseId);
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }

      // Add user message
      const userMessage = {
        role: "user" as const,
        content: message,
        timestamp: new Date().toISOString(),
      };

      const updatedMessages = [...session.messages, userMessage];

      // Generate AI feedback
      const feedback = await generateFeedback({
        title: caseData.title,
        context: caseData.context,
        objectives: caseData.objectives,
        keyQuestions: caseData.keyQuestions,
        conversationHistory: updatedMessages,
      }, message);

      const assistantMessage = {
        role: "assistant" as const,
        content: feedback,
        timestamp: new Date().toISOString(),
      };

      await storage.updateSession(sessionId, {
        messages: [...updatedMessages, assistantMessage],
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Request hint
  app.post("/api/sessions/hint", async (req, res) => {
    try {
      const { sessionId } = req.body;
      
      const session = await storage.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const caseData = await storage.getCaseById(session.caseId);
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }

      const hint = await generateHint({
        title: caseData.title,
        context: caseData.context,
        objectives: caseData.objectives,
        keyQuestions: caseData.keyQuestions,
        conversationHistory: session.messages,
      });

      const hintMessage = {
        role: "assistant" as const,
        content: hint,
        timestamp: new Date().toISOString(),
        isHint: true,
      };

      await storage.updateSession(sessionId, {
        messages: [...session.messages, hintMessage],
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Complete session and get performance analysis
  app.post("/api/sessions/complete", async (req, res) => {
    try {
      const { sessionId } = req.body;
      
      const session = await storage.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const caseData = await storage.getCaseById(session.caseId);
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }

      // Calculate time spent
      const startTime = new Date(session.startedAt).getTime();
      const endTime = new Date().getTime();
      const timeSpent = Math.floor((endTime - startTime) / 60000); // minutes

      // Generate performance analysis
      const performance = await generatePerformanceAnalysis({
        title: caseData.title,
        context: caseData.context,
        objectives: caseData.objectives,
        keyQuestions: caseData.keyQuestions,
        conversationHistory: session.messages,
      });

      performance.timeSpent = timeSpent;

      await storage.updateSession(sessionId, {
        status: "completed",
        completedAt: new Date().toISOString(),
        performance,
      });

      // Update user progress
      const progress = await storage.getProgress();
      const newCompletedCases = progress.completedCases + 1;
      const newAverageScore = Math.round(
        (progress.averageScore * progress.completedCases + performance.score) / newCompletedCases
      );
      const newTotalTimeSpent = progress.totalTimeSpent + timeSpent;
      
      const departmentStats = { ...progress.departmentStats };
      if (caseData.department in departmentStats) {
        departmentStats[caseData.department as keyof typeof departmentStats]++;
      }

      await storage.updateProgress({
        completedCases: newCompletedCases,
        averageScore: newAverageScore,
        totalTimeSpent: newTotalTimeSpent,
        departmentStats,
      });

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get user progress
  app.get("/api/progress", async (req, res) => {
    try {
      const progress = await storage.getProgress();
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
