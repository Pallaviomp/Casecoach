import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateHint, generateFeedback, generatePerformanceAnalysis } from "./openai";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);
  
  // Auth endpoint - get current user
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error: any) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Initialize database (seed cases) - public endpoint
  app.post("/api/init", async (req, res) => {
    try {
      await storage.seedCases();
      res.json({ success: true, message: "Database initialized" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Get all cases - public endpoint
  app.get("/api/cases", async (req, res) => {
    try {
      const cases = await storage.getAllCases();
      res.json(cases);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get specific case - public endpoint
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

  // Start a new case session - protected
  app.post("/api/sessions/start", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { caseId } = req.body;
      const caseData = await storage.getCaseById(caseId);
      
      if (!caseData) {
        return res.status(404).json({ error: "Case not found" });
      }

      const session = await storage.createSession({
        userId,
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

  // Get session details - protected
  app.get("/api/sessions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const session = await storage.getSessionById(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      // Verify session belongs to user
      if (session.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }
      res.json(session);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Send message and get AI feedback - protected
  app.post("/api/sessions/message", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId, message } = req.body;
      
      const session = await storage.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      // Verify session belongs to user
      if (session.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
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

  // Request hint - protected
  app.post("/api/sessions/hint", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId } = req.body;
      
      const session = await storage.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      // Verify session belongs to user
      if (session.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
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

  // Complete case session - protected
  app.post("/api/sessions/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId } = req.body;
      
      const session = await storage.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      // Verify session belongs to user
      if (session.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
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

      // Update or create user progress
      let progress = await storage.getProgress(userId);
      
      if (!progress) {
        // Create initial progress for user
        progress = await storage.createProgress({
          userId,
          completedCases: 0,
          averageScore: 0,
          totalTimeSpent: 0,
          departmentStats: {
            Finance: 0,
            Marketing: 0,
            Operations: 0,
            Strategy: 0,
          },
        });
      }

      const newCompletedCases = progress.completedCases + 1;
      const newAverageScore = Math.round(
        (progress.averageScore * progress.completedCases + performance.score) / newCompletedCases
      );
      const newTotalTimeSpent = progress.totalTimeSpent + timeSpent;
      
      const departmentStats = { ...progress.departmentStats };
      if (caseData.department in departmentStats) {
        departmentStats[caseData.department as keyof typeof departmentStats]++;
      }

      await storage.updateProgress(userId, {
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

  // Get user progress - protected
  app.get("/api/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let progress = await storage.getProgress(userId);
      
      if (!progress) {
        // Create initial progress for new user
        progress = await storage.createProgress({
          userId,
          completedCases: 0,
          averageScore: 0,
          totalTimeSpent: 0,
          departmentStats: {
            Finance: 0,
            Marketing: 0,
            Operations: 0,
            Strategy: 0,
          },
        });
      }
      
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get user's bookmarks - protected
  app.get("/api/bookmarks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookmarks = await storage.getBookmarksByUserId(userId);
      res.json(bookmarks);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create bookmark - protected
  app.post("/api/bookmarks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { caseId } = req.body;
      const bookmark = await storage.createBookmark({ userId, caseId });
      res.json(bookmark);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete bookmark - protected
  app.delete("/api/bookmarks/:caseId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteBookmark(userId, req.params.caseId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
