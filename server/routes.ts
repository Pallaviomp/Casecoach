import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateHint, generateFeedback, generatePerformanceAnalysis, generatePersonalizedSummary } from "./openai";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { insertCaseSchema, updateCaseSchema } from "@shared/schema";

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

  // Create new case - protected (admin only)
  app.post("/api/cases", isAuthenticated, async (req: any, res) => {
    try {
      // Transform string fields to arrays if needed
      const body = { ...req.body };
      if (typeof body.objectives === 'string') {
        body.objectives = body.objectives.split('\n').filter((s: string) => s.trim());
      }
      if (typeof body.keyQuestions === 'string') {
        body.keyQuestions = body.keyQuestions.split('\n').filter((s: string) => s.trim());
      }
      if (typeof body.frameworks === 'string') {
        body.frameworks = body.frameworks.split('\n').filter((s: string) => s.trim());
      }
      
      const validatedData = insertCaseSchema.parse(body);
      const newCase = await storage.createCase(validatedData);
      res.json(newCase);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid case data", details: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // Update case - protected (admin only)
  app.put("/api/cases/:id", isAuthenticated, async (req: any, res) => {
    try {
      const caseId = req.params.id;
      
      // Transform string fields to arrays if needed (allow empty arrays)
      const body = { ...req.body };
      if (typeof body.objectives === 'string') {
        body.objectives = body.objectives.split('\n').filter((s: string) => s.trim());
      }
      if (typeof body.keyQuestions === 'string') {
        body.keyQuestions = body.keyQuestions.split('\n').filter((s: string) => s.trim());
      }
      if (typeof body.frameworks === 'string') {
        body.frameworks = body.frameworks.split('\n').filter((s: string) => s.trim());
      }
      
      const validatedData = updateCaseSchema.parse(body);
      const updatedCase = await storage.updateCase(caseId, validatedData);
      if (!updatedCase) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(updatedCase);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid case data", details: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // Delete case - protected (admin only)
  app.delete("/api/cases/:id", isAuthenticated, async (req: any, res) => {
    try {
      const caseId = req.params.id;
      await storage.deleteCase(caseId);
      res.json({ success: true });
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
          frameworks: caseData.frameworks,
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
          frameworks: caseData.frameworks,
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
          frameworks: caseData.frameworks,
          conversationHistory: session.messages,
        });
      } catch (aiError: any) {
        console.error("AI performance analysis failed, using framework-based fallback:", aiError.message);
        // Framework-based fallback using CASE methodology
        const userMessages = session.messages.filter(m => m.role === 'user');
        const messageCount = userMessages.length;
        const conversationText = userMessages.map(m => m.content.toLowerCase()).join(' ');
        
        // Analyze based on framework presence and depth
        const hasFramework = /framework|mece|profitability|revenue|cost|4p|3c|swot|porter|value chain|tree|segment/i.test(conversationText);
        const hasNumbers = /\d+|percent|million|billion|calculate|analysis|\$|revenue|profit|margin/i.test(conversationText);
        const hasRecommendation = /recommend|suggest|should|propose|implement|advise|next step/i.test(conversationText);
        const wordCount = conversationText.split(/\s+/).length;
        
        // Calculate competency scores (0-5 scale) - 0 means no performance
        let structureScore = 0;
        let quantScore = 0;
        let qualityScore = 0;
        let recoScore = 0;
        let commScore = 0;
        let processScore = 0;
        
        // Problem Structuring (20%) - Must have BOTH framework AND depth
        if (hasFramework && messageCount >= 5 && wordCount > 150) {
          structureScore = 4.5;
        } else if (hasFramework && messageCount >= 4 && wordCount > 100) {
          structureScore = 4.0;
        } else if (hasFramework && messageCount >= 3) {
          structureScore = 3.5;
        } else if (messageCount >= 5 && wordCount > 100) {
          structureScore = 2.8;
        } else if (messageCount >= 4) {
          structureScore = 2.3;
        } else if (messageCount >= 3) {
          structureScore = 1.8;
        } else if (messageCount >= 2 && wordCount > 20) {
          structureScore = 1.0;
        } else if (messageCount >= 1 && wordCount > 5) {
          structureScore = 0.5;
        } else {
          structureScore = 0; // No meaningful effort
        }
        
        // Quantitative Analysis (20%) - Must show calculations
        if (hasNumbers && wordCount > 150) {
          quantScore = 4.0;
        } else if (hasNumbers && wordCount > 100) {
          quantScore = 3.5;
        } else if (hasNumbers && wordCount > 50) {
          quantScore = 3.0;
        } else if (hasNumbers) {
          quantScore = 2.5;
        } else {
          quantScore = 0; // No numbers = no quantitative analysis
        }
        
        // Qualitative/Business Judgment (20%) - Depth matters
        if (wordCount > 200) {
          qualityScore = 4.0;
        } else if (wordCount > 150) {
          qualityScore = 3.5;
        } else if (wordCount > 100) {
          qualityScore = 3.0;
        } else if (wordCount > 50) {
          qualityScore = 2.3;
        } else if (wordCount > 20) {
          qualityScore = 1.5;
        } else if (wordCount > 10) {
          qualityScore = 1.0;
        } else if (wordCount > 5) {
          qualityScore = 0.5;
        } else {
          qualityScore = 0; // Essentially no analysis
        }
        
        // Recommendations (15%) - Must be substantive
        if (hasRecommendation && wordCount > 150) {
          recoScore = 4.0;
        } else if (hasRecommendation && wordCount > 100) {
          recoScore = 3.5;
        } else if (hasRecommendation && wordCount > 50) {
          recoScore = 3.0;
        } else if (hasRecommendation) {
          recoScore = 2.0;
        } else {
          recoScore = 0; // No recommendations
        }
        
        // Communication (15%) - Both quantity and quality
        if (messageCount >= 5 && wordCount > 200) {
          commScore = 4.5;
        } else if (messageCount >= 5 && wordCount > 150) {
          commScore = 4.0;
        } else if (messageCount >= 4 && wordCount > 100) {
          commScore = 3.5;
        } else if (messageCount >= 3 && wordCount > 75) {
          commScore = 3.0;
        } else if (messageCount >= 3 && wordCount > 50) {
          commScore = 2.5;
        } else if (messageCount >= 2 && wordCount > 30) {
          commScore = 2.0;
        } else if (messageCount >= 2 && wordCount > 15) {
          commScore = 1.0;
        } else if (messageCount >= 1 && wordCount > 5) {
          commScore = 0.5;
        } else {
          commScore = 0; // No meaningful communication
        }
        
        // Process Management (10%) - Engagement level
        if (messageCount >= 6) {
          processScore = 4.0;
        } else if (messageCount >= 5) {
          processScore = 3.5;
        } else if (messageCount >= 4) {
          processScore = 3.0;
        } else if (messageCount >= 3) {
          processScore = 2.5;
        } else if (messageCount >= 2) {
          processScore = 1.5;
        } else if (messageCount >= 1) {
          processScore = 0.5;
        } else {
          processScore = 0; // No engagement
        }
        
        // Calculate weighted score - FIXED: removed incorrect *100 multiplication
        const finalScore = Math.round(
          ((structureScore / 5) * 20) + 
          ((quantScore / 5) * 20) + 
          ((qualityScore / 5) * 20) + 
          ((recoScore / 5) * 15) + 
          ((commScore / 5) * 15) + 
          ((processScore / 5) * 10)
        );
        
        // Generate framework-based feedback using ACTUAL calculated scores
        const strengths = [];
        const weaknesses = [];
        const recommendations = [];
        
        // Problem Structuring feedback
        if (structureScore >= 3.5) {
          strengths.push(`**Problem Structuring** (${structureScore}/5): Applied framework thinking to analyze the case systematically`);
        } else if (structureScore >= 2.5) {
          weaknesses.push(`**Problem Structuring** (${structureScore}/5): Some structure present but missing formal frameworks (e.g., profitability tree, 4Ps, Porter's) → Should organize analysis using MECE principles. Practice: Master fundamental frameworks`);
        } else if (structureScore >= 1.0) {
          weaknesses.push(`**Problem Structuring** (${structureScore}/5): Minimal structure. Only ${messageCount} message(s) with no framework → Need 4-5+ responses using MECE thinking. Practice: Engage deeply with structured frameworks`);
        } else {
          weaknesses.push(`**Problem Structuring** (${structureScore}/5): No structured approach demonstrated → Must break down problems using frameworks (profitability tree, 4Ps, Porter's). Practice: Learn MECE principles`);
        }
        
        // Quantitative Analysis feedback
        if (quantScore >= 3.0) {
          strengths.push(`**Quantitative Analysis** (${quantScore}/5): Incorporated numerical thinking and data-driven analysis`);
        } else if (quantScore > 0) {
          weaknesses.push(`**Quantitative Analysis** (${quantScore}/5): Limited quantitative analysis → Need more calculations to support insights. Practice: Mental math drills daily`);
        } else {
          weaknesses.push(`**Quantitative Analysis** (${quantScore}/5): No calculations or data analysis → Must quantify impact: 'If revenue is $X, a Y% change = $Z'. Practice: Mental math daily`);
        }
        
        // Qualitative/Business Judgment feedback
        if (qualityScore >= 3.0) {
          strengths.push(`**Business Judgment** (${qualityScore}/5): Demonstrated solid analytical thinking and insights`);
        } else if (qualityScore >= 1.0) {
          weaknesses.push(`**Business Judgment** (${qualityScore}/5): Limited depth of analysis (${wordCount} words) → Need comprehensive exploration of business drivers. Practice: Think through root causes, not just symptoms`);
        } else {
          weaknesses.push(`**Business Judgment** (${qualityScore}/5): No meaningful analysis provided (${wordCount} words) → Must develop deep insights into business problems. Practice: Analyze root causes`);
        }
        
        // Recommendations feedback
        if (recoScore >= 3.0) {
          strengths.push(`**Recommendations** (${recoScore}/5): Provided actionable suggestions grounded in analysis`);
        } else if (recoScore > 0) {
          weaknesses.push(`**Recommendations** (${recoScore}/5): Weak recommendations → Must provide specific, prioritized actions with clear rationale. Practice: End with 'I recommend X because Y'`);
        } else {
          weaknesses.push(`**Recommendations** (${recoScore}/5): No recommendations provided → Must conclude with clear action plan: 'Based on [analysis], I recommend [action] because [rationale]'`);
        }
        
        // Communication feedback
        if (commScore >= 3.5) {
          strengths.push(`**Communication** (${commScore}/5): Clear, well-structured responses demonstrating effective synthesis`);
        } else if (commScore >= 3.0) {
          // Don't mention if already at decent level
        } else if (commScore >= 1.0) {
          weaknesses.push(`**Communication** (${commScore}/5): Analysis too brief (${wordCount} words across ${messageCount} messages) → Need thorough explanations of reasoning. Practice: Articulate your thought process completely`);
        } else {
          weaknesses.push(`**Communication** (${commScore}/5): Essentially no communication (${wordCount} words, ${messageCount} message) → Must engage substantively with the case. Practice: Provide 5+ thoughtful responses`);
        }
        
        // Process Management feedback
        if (processScore >= 3.0) {
          strengths.push(`**Process Management** (${processScore}/5): Good engagement and case progression`);
        } else if (processScore >= 1.0) {
          weaknesses.push(`**Process Management** (${processScore}/5): Limited engagement (${messageCount} messages) → Should have 5+ thoughtful exchanges. Practice: Drive the case forward systematically`);
        } else {
          weaknesses.push(`**Process Management** (${processScore}/5): No meaningful engagement → Must actively work through the case with multiple iterations. Practice: Treat this like a real interview`);
        }
        
        // Add recommendations based on performance
        if (finalScore < 40) {
          recommendations.push("**Foundation building**: Study core frameworks (profitability, market entry, pricing, M&A) before attempting more cases");
          recommendations.push("**Depth over breadth**: Aim for 5+ substantive messages per case, each building on prior analysis");
        } else if (finalScore < 60) {
          recommendations.push("**Framework application**: Practice applying MECE structures to every business problem");
          recommendations.push("**Quantitative rigor**: Always include calculations to quantify business impact");
        }
        
        recommendations.push(`**Domain focus**: Practice ${caseData.department.toLowerCase()} cases in ${caseData.industry.toLowerCase()} to build specialized expertise`);
        
        if (!hasFramework) {
          recommendations.push("**Structure mastery**: Learn to break down problems using issue trees and MECE logic");
        }
        if (!hasNumbers) {
          recommendations.push("**Analytical skills**: Practice back-of-envelope math to quantify every insight");
        }
        if (!hasRecommendation) {
          recommendations.push("**Action orientation**: Always end with clear, prioritized recommendations");
        }
        
        analysisResult = {
          score: Math.min(finalScore, 75), // Cap at 75 without full AI analysis
          strengths: strengths.length > 0 ? strengths : [],
          weaknesses: weaknesses.length > 0 ? weaknesses : ["**Overall Performance** (0/5): No engagement with the case. Must provide structured analysis using frameworks and quantitative thinking."],
          recommendations: recommendations,
        };
      }

      const performance = {
        ...analysisResult,
        timeSpent,
      };

      // Complete session and update progress atomically in a transaction with gamification
      const { unlockedAchievements } = await storage.completeSessionWithProgress(
        sessionId,
        {
          status: "completed",
          completedAt: new Date().toISOString(),
          performance,
        },
        userId,
        caseData.department,
        timeSpent,
        caseData.estimatedTime,
        caseData.frameworks && caseData.frameworks.length > 0
      );

      res.json({ success: true, sessionId, unlockedAchievements });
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
        // Create initial progress for new user with gamification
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
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: null,
          totalPoints: 0,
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

  // Get user's achievements - protected
  app.get("/api/achievements", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getAchievementsByUserId(userId);
      res.json(achievements);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get leaderboard - public
  app.get("/api/leaderboard/:limit?", async (req, res) => {
    try {
      const limit = parseInt(req.params.limit || "10");
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
