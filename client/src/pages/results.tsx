import { useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, TrendingUp, Clock, Award, ArrowRight, BarChart3 } from "lucide-react";
import { CaseSession } from "@shared/schema";
import Confetti from "react-confetti";
import { useWindowSize } from "@/hooks/use-window-size";

export default function Results() {
  const [, params] = useRoute("/results/:sessionId");
  const sessionId = params?.sessionId;
  const [, setLocation] = useLocation();
  const { width, height } = useWindowSize();

  const { data: session, isLoading } = useQuery<CaseSession>({
    queryKey: [`/api/sessions/${sessionId}`],
    enabled: !!sessionId,
  });

  useEffect(() => {
    if (session && session.status !== "completed") {
      setLocation(`/case/${session.caseId}`);
    }
  }, [session]);

  if (isLoading || !session) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading results...</p>
          </div>
        </div>
      </div>
    );
  }

  const performance = session.performance;
  if (!performance) {
    return null;
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500";
    if (score >= 60) return "text-amber-500";
    return "text-rose-500";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return { label: "Excellent", color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" };
    if (score >= 60) return { label: "Good", color: "bg-amber-500/10 text-amber-700 dark:text-amber-400" };
    return { label: "Needs Improvement", color: "bg-rose-500/10 text-rose-700 dark:text-rose-400" };
  };

  const scoreBadge = getScoreBadge(performance.score);
  const timeSpent = Math.floor((session.completedAt ? new Date(session.completedAt).getTime() - new Date(session.startedAt).getTime() : 0) / 60000);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {performance.score >= 80 && (
        <Confetti
          width={width}
          height={height}
          recycle={false}
          numberOfPieces={500}
          gravity={0.3}
        />
      )}

      <div className="container mx-auto max-w-4xl px-6 py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Award className="h-8 w-8 text-primary" />
          </div>
          <h1 className="mb-2 font-serif text-4xl font-bold text-foreground">Case Completed!</h1>
          <p className="text-lg text-muted-foreground">
            Here's how you performed
          </p>
        </div>

        {/* Score Card */}
        <Card className="mb-8 p-8">
          <div className="text-center">
            <Badge className={`mb-4 ${scoreBadge.color}`} data-testid="badge-performance">
              {scoreBadge.label}
            </Badge>
            <div className={`mb-2 font-serif text-7xl font-bold ${getScoreColor(performance.score)}`} data-testid="text-score">
              {performance.score}%
            </div>
            <p className="mb-6 text-muted-foreground">Overall Score</p>
            
            <div className="flex items-center justify-center gap-6 border-t pt-6">
              <div className="text-center">
                <div className="mb-1 flex items-center justify-center gap-2 text-2xl font-bold text-foreground">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  {timeSpent}
                </div>
                <p className="text-sm text-muted-foreground">Minutes</p>
              </div>
              <div className="h-12 w-px bg-border" />
              <div className="text-center">
                <div className="mb-1 flex items-center justify-center gap-2 text-2xl font-bold text-foreground">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  {performance.strengths.length}
                </div>
                <p className="text-sm text-muted-foreground">Strengths</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Strengths */}
        <Card className="mb-6 p-6">
          <div className="mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <h3 className="font-serif text-xl font-bold text-foreground">What You Did Well</h3>
          </div>
          <ul className="space-y-4">
            {performance.strengths.map((strength, index) => {
              // Parse the detailed format: **Competency (Score)**: Description
              const match = strength.match(/\*\*(.*?)\*\*\s*(\(.*?\))?\s*:\s*(.*)/);
              if (match) {
                const [, competency, score, description] = match;
                return (
                  <li key={index} className="flex items-start gap-3" data-testid={`strength-${index}`}>
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <div className="flex-1">
                      <div className="font-semibold text-foreground">
                        {competency} {score && <span className="text-emerald-600 dark:text-emerald-400">{score}</span>}
                      </div>
                      <div className="mt-1 text-muted-foreground">{description}</div>
                    </div>
                  </li>
                );
              }
              // Fallback to simple display
              return (
                <li key={index} className="flex items-start gap-3" data-testid={`strength-${index}`}>
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <span className="text-foreground">{strength}</span>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Areas for Improvement */}
        <Card className="mb-6 p-6">
          <div className="mb-4 flex items-center gap-2">
            <XCircle className="h-5 w-5 text-amber-500" />
            <h3 className="font-serif text-xl font-bold text-foreground">Areas for Improvement</h3>
          </div>
          <ul className="space-y-4">
            {performance.weaknesses.map((weakness, index) => {
              // Parse: **Competency**: What they said → What they could have said. Practice needed: suggestion
              const parts = weakness.split('→');
              const headerMatch = weakness.match(/\*\*(.*?)\*\*\s*:\s*(.*?)(?:→|$)/);
              const practiceMatch = weakness.match(/Practice needed:\s*(.*)/i);
              
              if (headerMatch) {
                const [, competency, current] = headerMatch;
                const improved = parts[1]?.split('Practice needed:')[0]?.trim();
                const practice = practiceMatch?.[1];
                
                return (
                  <li key={index} className="flex items-start gap-3" data-testid={`weakness-${index}`}>
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                    <div className="flex-1">
                      <div className="font-semibold text-foreground">{competency}</div>
                      {parts.length > 1 ? (
                        <div className="mt-1 space-y-1">
                          <div className="text-sm text-muted-foreground">
                            <span className="text-rose-600 dark:text-rose-400">What you said:</span> {current}
                          </div>
                          {improved && (
                            <div className="text-sm text-muted-foreground">
                              <span className="text-emerald-600 dark:text-emerald-400">Better approach:</span> {improved}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="mt-1 text-muted-foreground">{current}</div>
                      )}
                      {practice && (
                        <div className="mt-2 rounded-md bg-amber-500/10 px-3 py-2 text-sm">
                          <span className="font-medium text-amber-700 dark:text-amber-400">Practice needed:</span>{' '}
                          <span className="text-muted-foreground">{practice}</span>
                        </div>
                      )}
                    </div>
                  </li>
                );
              }
              
              // Fallback
              return (
                <li key={index} className="flex items-start gap-3" data-testid={`weakness-${index}`}>
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                  <span className="text-foreground">{weakness}</span>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Recommendations */}
        <Card className="mb-8 p-6">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="font-serif text-xl font-bold text-foreground">Recommended Next Steps</h3>
          </div>
          <ul className="space-y-4">
            {performance.recommendations.map((rec, index) => {
              // Parse: **Practice Area**: Description
              const match = rec.match(/\*\*(.*?)\*\*\s*:\s*(.*)/);
              if (match) {
                const [, category, description] = match;
                return (
                  <li key={index} className="flex items-start gap-3" data-testid={`recommendation-${index}`}>
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <div className="flex-1">
                      <div className="font-semibold text-primary">{category}</div>
                      <div className="mt-1 text-muted-foreground">{description}</div>
                    </div>
                  </li>
                );
              }
              // Fallback
              return (
                <li key={index} className="flex items-start gap-3" data-testid={`recommendation-${index}`}>
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <span className="text-foreground">{rec}</span>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Action Buttons */}
        <div className="grid gap-4 md:grid-cols-3">
          <Button
            size="lg"
            variant="outline"
            onClick={() => setLocation('/library')}
            className="gap-2"
            data-testid="button-try-another"
          >
            <ArrowRight className="h-4 w-4" />
            Try Another Case
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => setLocation('/dashboard')}
            className="gap-2"
            data-testid="button-view-dashboard"
          >
            <BarChart3 className="h-4 w-4" />
            View Dashboard
          </Button>
          <Button
            size="lg"
            onClick={() => setLocation('/library')}
            className="gap-2"
            data-testid="button-browse-cases"
          >
            Browse All Cases
          </Button>
        </div>
      </div>
    </div>
  );
}
