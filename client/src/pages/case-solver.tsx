import { useState, useEffect, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { ChatMessage } from "@/components/chat-message";
import { PerformanceSummary } from "@/components/performance-summary";
import { AchievementCelebration } from "@/components/achievement-celebration";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Send, CheckCircle, StickyNote, LogIn, Clock } from "lucide-react";
import { Case, CaseSession } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export default function CaseSolver() {
  const [, params] = useRoute("/case/:id");
  const caseId = params?.id;
  const [, setLocation] = useLocation();
  
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [isCompleting, setIsCompleting] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [completedSessionId, setCompletedSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: savedNotes } = useQuery<any>({
    queryKey: [`/api/notes/${sessionId}`],
    enabled: !!sessionId && isAuthenticated,
  });

  useEffect(() => {
    if (savedNotes?.content) {
      setNotes(savedNotes.content);
    }
  }, [savedNotes]);

  const saveNotesMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", "/api/notes", { 
        sessionId, 
        content 
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/notes/${sessionId}`] });
      toast({
        title: "Notes Saved",
        description: "Your notes have been saved successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: "Failed to save notes. Please try again.",
        variant: "destructive",
      });
    },
  });

  const { data: caseData } = useQuery<Case>({
    queryKey: [`/api/cases/${caseId}`],
    enabled: !!caseId,
  });

  const { data: session, refetch: refetchSession } = useQuery<CaseSession>({
    queryKey: [`/api/sessions/${sessionId}`],
    enabled: !!sessionId,
  });

  const startSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/sessions/start", { caseId });
      return response.json();
    },
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      refetchSession();
    },
    onError: (error: Error) => {
      if (error.message.includes("401")) {
        toast({
          title: "Authentication Required",
          description: "Please log in to start a case session.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to start session. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/sessions/message", { 
        sessionId, 
        message 
      });
      return response.json();
    },
    onSuccess: () => {
      refetchSession();
      setInput("");
    },
    onError: (error: Error) => {
      if (error.message.includes("401")) {
        toast({
          title: "Authentication Required",
          description: "Please log in to use the chat.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to send message. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const requestHintMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/sessions/hint", { sessionId });
      return response.json();
    },
    onSuccess: () => {
      refetchSession();
    },
    onError: (error: Error) => {
      if (error.message.includes("401")) {
        toast({
          title: "Authentication Required",
          description: "Please log in to get hints.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to get hint. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const completeSessionMutation = useMutation({
    mutationFn: async () => {
      setIsCompleting(true);
      const response = await apiRequest("POST", "/api/sessions/complete", { sessionId });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      const sessionIdToUse = data.sessionId || sessionId;
      setCompletedSessionId(sessionIdToUse);
      
      // Check if achievements were unlocked
      if (data.unlockedAchievements && data.unlockedAchievements.length > 0) {
        setUnlockedAchievements(data.unlockedAchievements);
        setShowCelebration(true);
      } else {
        // Navigate immediately if no achievements
        window.location.href = `/results/${sessionIdToUse}`;
      }
    },
    onError: (error: Error) => {
      setIsCompleting(false);
      toast({
        title: "Error",
        description: "Failed to complete case. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCelebrationClose = () => {
    setShowCelebration(false);
    if (completedSessionId) {
      window.location.href = `/results/${completedSessionId}`;
    }
  };

  useEffect(() => {
    if (caseId && !sessionId && isAuthenticated && !isCompleting) {
      startSessionMutation.mutate();
    }
  }, [caseId, isAuthenticated, isCompleting]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages]);

  const isCompleted = session?.status === "completed";
  const messages = session?.messages || [];

  // Timer effect - updates every second
  useEffect(() => {
    if (!session?.startedAt || isCompleted) return;

    const interval = setInterval(() => {
      const startTime = new Date(session.startedAt!).getTime();
      const now = new Date().getTime();
      const elapsed = Math.floor((now - startTime) / 1000); // seconds
      setElapsedTime(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [session?.startedAt, isCompleted]);

  const handleSend = () => {
    if (input.trim() && !sendMessageMutation.isPending) {
      sendMessageMutation.mutate(input);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!caseData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading case...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto max-w-7xl px-6 py-8">
        {/* Case Header */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="mb-2 font-serif text-3xl font-bold text-foreground" data-testid="text-case-title">
              {caseData.title}
            </h1>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{caseData.department}</Badge>
              <Badge>{caseData.difficulty}</Badge>
              <Badge variant="outline">{caseData.industry}</Badge>
            </div>
          </div>
          {!isCompleted && (
            <Button 
              onClick={() => completeSessionMutation.mutate()}
              disabled={completeSessionMutation.isPending || messages.length < 3}
              data-testid="button-complete-case"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Complete Case
            </Button>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Case Content */}
          <div className="lg:col-span-2">
            <Card className="mb-6 p-6">
              <h2 className="mb-3 font-serif text-xl font-bold text-foreground">Context</h2>
              <p className="text-sm leading-relaxed text-foreground">{caseData.context}</p>
            </Card>

                <Card className="mb-6 p-6">
                  <h2 className="mb-3 font-serif text-xl font-bold text-foreground">Objectives</h2>
                  <ul className="space-y-2">
                    {caseData.objectives.map((obj, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        <span className="text-foreground">{obj}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="mb-6 p-6">
                  <h2 className="mb-3 font-serif text-xl font-bold text-foreground">Key Questions</h2>
                  <ul className="space-y-2">
                    {caseData.keyQuestions.map((q, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                        <span className="text-foreground">{q}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                {caseData.frameworks && caseData.frameworks.length > 0 && (
                  <Card className="mb-6 p-6 bg-accent/5 border-primary/20">
                    <h2 className="mb-3 font-serif text-xl font-bold text-foreground">Recommended Frameworks</h2>
                    <p className="mb-3 text-sm text-muted-foreground">
                      Consider using these frameworks to structure your analysis:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {caseData.frameworks.map((framework, i) => (
                        <Badge 
                          key={i} 
                          variant="outline" 
                          className="bg-primary/5 border-primary/30 text-primary"
                          data-testid={`badge-framework-${i}`}
                        >
                          {framework}
                        </Badge>
                      ))}
                    </div>
                  </Card>
                )}

                {isAuthenticated && (
                  <Card className="p-6">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="font-serif text-xl font-bold text-foreground flex items-center gap-2">
                        <StickyNote className="h-5 w-5" />
                        My Notes
                      </h2>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => saveNotesMutation.mutate(notes)}
                        disabled={saveNotesMutation.isPending}
                        data-testid="button-save-notes"
                      >
                        {saveNotesMutation.isPending ? "Saving..." : "Save Notes"}
                      </Button>
                    </div>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Take notes while solving this case..."
                      className="min-h-[150px] resize-none"
                      data-testid="input-notes"
                    />
                  </Card>
                )}
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-1">
            <Card className="flex h-[600px] flex-col">
              <div className="border-b p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-foreground">AI Assistant</h3>
                    <p className="text-xs text-muted-foreground">Get hints and feedback in real-time</p>
                  </div>
                  {session?.startedAt && !isCompleted && (
                    <div className="flex items-center gap-2 rounded-md bg-primary/10 px-3 py-1.5" data-testid="timer-display">
                      <Clock className="h-4 w-4 text-primary" />
                      <span className="font-mono text-sm font-semibold text-primary">
                        {Math.floor(elapsedTime / 60)}:{String(elapsedTime % 60).padStart(2, '0')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4">
                {!isAuthenticated ? (
                  <div className="flex h-full items-center justify-center">
                    <div className="text-center max-w-xs">
                      <div className="mb-4 flex justify-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                          <LogIn className="h-8 w-8 text-primary" />
                        </div>
                      </div>
                      <h4 className="mb-2 font-serif text-lg font-bold text-foreground">Login Required</h4>
                      <p className="mb-4 text-sm text-muted-foreground">
                        Please log in to chat with the AI assistant and get personalized feedback on your analysis.
                      </p>
                      <a href="/api/login">
                        <Button data-testid="button-chat-login">
                          <LogIn className="mr-2 h-4 w-4" />
                          Log In to Continue
                        </Button>
                      </a>
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, i) => (
                      <ChatMessage key={i} {...msg} />
                    ))}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input Area */}
              {!isCompleted && isAuthenticated && (
                <div className="border-t p-4">
                  <div className="mb-2 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => requestHintMutation.mutate()}
                      disabled={requestHintMutation.isPending}
                      className="gap-1"
                      data-testid="button-request-hint"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      Hint
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Share your analysis or ask a question..."
                      className="min-h-[60px] resize-none"
                      data-testid="input-message"
                    />
                    <Button 
                      onClick={handleSend}
                      disabled={!input.trim() || sendMessageMutation.isPending}
                      size="icon"
                      data-testid="button-send"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Achievement Celebration Modal */}
      <AchievementCelebration
        unlockedAchievements={unlockedAchievements}
        isOpen={showCelebration}
        onClose={handleCelebrationClose}
      />
    </div>
  );
}
