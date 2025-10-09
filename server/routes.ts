import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateHint, generateFeedback, generatePerformanceAnalysis, generatePersonalizedSummary } from "./openai";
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
        startedAt: null,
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

      // If this is the first user message, update startedAt to now (start the timer)
      const isFirstMessage = session.messages.filter(m => m.role === 'user').length === 0;
      if (isFirstMessage) {
        await storage.updateSession(sessionId, {
          startedAt: new Date().toISOString()
        });
      }

      // Add user message
      const userMessage = {
        role: "user" as const,
        content: message,
        timestamp: new Date().toISOString(),
      };

      const updatedMessages = [...session.messages, userMessage];

      // Generate AI feedback with fallback
      let feedback: string;
      try {
        feedback = await generateFeedback({
          title: caseData.title,
          context: caseData.context,
          objectives: caseData.objectives,
          keyQuestions: caseData.keyQuestions,
          conversationHistory: updatedMessages,
        }, message);
      } catch (aiError: any) {
        console.error("AI feedback generation failed, using fallback:", aiError.message);
        // Fallback response when AI is unavailable
        feedback = "I understand your analysis. Please continue developing your thoughts and recommendations. Consider the case objectives and key questions to structure your approach.";
      }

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
      console.error("Error in /api/sessions/message:", error);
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

      // Generate hint with fallback
      let hint: string;
      try {
        hint = await generateHint({
          title: caseData.title,
          context: caseData.context,
          objectives: caseData.objectives,
          keyQuestions: caseData.keyQuestions,
          conversationHistory: session.messages,
        });
      } catch (aiError: any) {
        console.error("AI hint generation failed, using fallback:", aiError.message);
        // Fallback hint when AI is unavailable
        hint = "💡 Consider breaking down the problem using a structured framework. Review the case objectives and identify the key drivers affecting the situation. What data or analysis would help you make a recommendation?";
      }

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

      // Calculate time spent (if timer was started)
      let timeSpent = 0;
      if (session.startedAt) {
        const startTime = new Date(session.startedAt).getTime();
        const endTime = new Date().getTime();
        timeSpent = Math.floor((endTime - startTime) / 60000); // minutes
      }

      // Generate performance analysis with fallback
      let analysisResult;
      try {
        analysisResult = await generatePerformanceAnalysis({
          title: caseData.title,
          context: caseData.context,
          objectives: caseData.objectives,
          keyQuestions: caseData.keyQuestions,
          conversationHistory: session.messages,
        });
      } catch (aiError: any) {
        console.error("AI performance analysis failed, using framework-based fallback:", aiError.message);
        // Framework-based fallback using CASE methodology
        const userMessages = session.messages.filter(m => m.role === 'user');
        const messageCount = userMessages.length;
        const conversationText = userMessages.map(m => m.content.toLowerCase()).join(' ');
        
        // Analyze based on framework presence and depth
        const hasFramework = /framework|mece|profitability|revenue|cost|4p|3c|swot|porter|value chain/i.test(conversationText);
        const hasNumbers = /\d+|percent|million|billion|calculate|analysis/i.test(conversationText);
        const hasRecommendation = /recommend|suggest|should|propose|implement/i.test(conversationText);
        const wordCount = conversationText.split(/\s+/).length;
        
        // Calculate competency scores (1-5 scale)
        let structureScore = messageCount >= 3 && hasFramework ? 3.5 : (messageCount >= 3 ? 2.5 : 1.5);
        let quantScore = hasNumbers ? 3.0 : 1.5;
        let qualityScore = wordCount > 100 ? 3.0 : (wordCount > 50 ? 2.5 : 2.0);
        let recoScore = hasRecommendation ? 3.0 : 2.0;
        let commScore = messageCount >= 3 ? 3.0 : 2.5;
        let processScore = messageCount >= 3 ? 3.0 : 2.0;
        
        // Calculate weighted score (out of 100)
        const finalScore = Math.round(
          (structureScore * 20) + (quantScore * 20) + (qualityScore * 20) + 
          (recoScore * 15) + (commScore * 15) + (processScore * 10)
        );
        
        // Generate framework-based feedback
        const strengths = [];
        const weaknesses = [];
        const recommendations = [];
        
        if (hasFramework) {
          strengths.push("**Problem Structuring** (3.5/5): Applied framework thinking to analyze the case");
        } else if (messageCount >= 2) {
          weaknesses.push("**Problem Structuring** (2.5/5): Missing structured framework (e.g., profitability tree, 4Ps) → Should have organized analysis using MECE principles. Practice: Learn fundamental frameworks");
        } else {
          weaknesses.push("**Problem Structuring** (1.5/5): Insufficient analysis depth. Only " + messageCount + " message(s) provided → Need 4-5+ thoughtful responses. Practice: Engage more deeply with cases");
        }
        
        if (hasNumbers) {
          strengths.push("**Quantitative Analysis** (3.0/5): Incorporated numerical thinking into analysis");
        } else {
          weaknesses.push("**Quantitative Analysis** (1.5/5): No calculations or data analysis performed → Should quantify impact: 'If revenue is $X, a Y% change = $Z impact'. Practice: Mental math daily");
        }
        
        if (hasRecommendation) {
          strengths.push("**Recommendations** (3.0/5): Provided actionable suggestions");
        } else {
          weaknesses.push("**Recommendations** (2.0/5): No clear recommendations provided → Should end with: 'I recommend [action] because [analysis shows]'. Practice: Always conclude with prioritized actions");
        }
        
        if (wordCount < 50) {
          weaknesses.push("**Communication** (" + commScore + "/5): Analysis too brief (" + wordCount + " words) → Need deeper exploration. Practice: Explain reasoning thoroughly");
        }
        
        // Add recommendations
        if (finalScore < 50) {
          recommendations.push("**Start with basics**: Study fundamental frameworks (profitability, market entry, M&A) before attempting cases");
          recommendations.push("**Increase engagement**: Aim for 5+ thoughtful messages per case, each building on previous analysis");
        }
        recommendations.push("**Practice " + caseData.department.toLowerCase() + " cases**: Focus on " + caseData.industry.toLowerCase() + " industry to build expertise");
        if (!hasFramework) {
          recommendations.push("**Framework mastery**: Practice applying MECE structures to break down complex problems systematically");
        }
        if (!hasNumbers) {
          recommendations.push("**Quantitative skills**: Practice back-of-envelope calculations to quantify business impact");
        }
        
        analysisResult = {
          score: Math.max(15, Math.min(finalScore, 75)), // Cap at 75 without AI
          strengths: strengths.length > 0 ? strengths : ["**Participation** (2.0/5): Attempted the case exercise"],
          weaknesses: weaknesses,
          recommendations: recommendations,
        };
      }

      const performance = {
        ...analysisResult,
        timeSpent,
      };

      // Complete session and update progress atomically in a transaction
      await storage.completeSessionWithProgress(
        sessionId,
        {
          status: "completed",
          completedAt: new Date().toISOString(),
          performance,
        },
        userId,
        caseData.department,
        timeSpent
      );

      res.json({ success: true, sessionId });
    } catch (error: any) {
      console.error("Error in /api/sessions/complete:", error);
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
      
      // Get completed sessions for performance history
      const completedSessions = await storage.getCompletedSessions(userId);
      
      res.json({
        ...progress,
        completedSessions,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get personalized feedback summary - protected
  app.get("/api/feedback-summary", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get all completed sessions with their case details
      const completedSessions = await storage.getCompletedSessions(userId);
      
      // Filter sessions that have performance data
      const sessionsWithPerformance = completedSessions.filter(session => session.performance);
      
      if (sessionsWithPerformance.length === 0) {
        // No completed cases - return encouraging message
        const summary = await generatePersonalizedSummary([]);
        return res.json(summary);
      }
      
      // Get all unique case IDs and fetch cases in batch
      const caseIds = Array.from(new Set(sessionsWithPerformance.map(s => s.caseId)));
      const allCases = await storage.getAllCases();
      const casesMap = new Map(allCases.map(c => [c.id, c]));
      
      // Map sessions with case data
      const sessionsWithFeedback = sessionsWithPerformance.map((session) => {
        const caseData = casesMap.get(session.caseId);
        return {
          caseTitle: caseData?.title || 'Unknown Case',
          department: caseData?.department || 'Unknown',
          score: session.performance!.score,
          strengths: session.performance!.strengths,
          weaknesses: session.performance!.weaknesses,
          recommendations: session.performance!.recommendations,
        };
      });

      // Generate personalized summary using AI
      const summary = await generatePersonalizedSummary(sessionsWithFeedback);
      
      res.json(summary);
    } catch (error: any) {
      console.error("Error generating feedback summary:", error);
      // Return fallback summary on error
      res.json({
        overallInsight: "We're working on generating your personalized feedback. Keep practicing!",
        keyStrengths: [],
        focusAreas: [],
        nextSteps: "Continue solving cases to track your progress."
      });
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
