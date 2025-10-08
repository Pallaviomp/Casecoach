import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, TrendingUp, CheckCircle, Eye } from "lucide-react";
import { CaseSession, Case } from "@shared/schema";
import { useLocation } from "wouter";

type CompletedSessionWithCase = CaseSession & {
  case?: Case;
};

export default function MyCases() {
  const [, setLocation] = useLocation();

  const { data: progress } = useQuery<any>({
    queryKey: ["/api/progress"],
  });

  const { data: allCases = [] } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
  });

  const completedSessions = (progress?.completedSessions || []) as CaseSession[];

  // Map sessions to cases
  const sessionsWithCases: CompletedSessionWithCase[] = completedSessions.map(session => ({
    ...session,
    case: allCases.find(c => c.id === session.caseId)
  }));

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 85) return "default";
    if (score >= 70) return "secondary";
    return "destructive";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 85) return "Excellent";
    if (score >= 70) return "Good";
    if (score >= 50) return "Needs Improvement";
    return "Below Expectations";
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <h1 className="mb-2 font-serif text-4xl font-bold text-foreground">My Solved Cases</h1>
          <p className="text-lg text-muted-foreground">
            Review your completed cases and track your progress
          </p>
        </div>

        {sessionsWithCases.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <CheckCircle className="h-10 w-10 text-muted-foreground" />
              </div>
            </div>
            <h2 className="mb-2 font-serif text-2xl font-bold text-foreground">No Cases Solved Yet</h2>
            <p className="mb-6 text-muted-foreground">
              Start solving cases to see your performance history here
            </p>
            <Button onClick={() => setLocation('/library')} data-testid="button-browse-cases">
              Browse Cases
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {sessionsWithCases.map((session) => (
              <Card 
                key={session.id} 
                className="p-6 hover-elevate transition-all cursor-pointer"
                onClick={() => setLocation(`/results/${session.id}`)}
                data-testid={`solved-case-${session.id}`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-3 flex-wrap">
                      <h3 className="font-serif text-xl font-bold text-foreground">
                        {session.case?.title || "Case"}
                      </h3>
                      <Badge variant="outline">{session.case?.department}</Badge>
                      <Badge>{session.case?.difficulty}</Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>
                          {session.performance?.timeSpent 
                            ? `${session.performance.timeSpent} min` 
                            : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        <span>
                          {session.completedAt 
                            ? new Date(session.completedAt).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric', 
                                year: 'numeric' 
                              })
                            : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        <span className="font-serif text-3xl font-bold text-foreground">
                          {session.performance?.score || 0}%
                        </span>
                      </div>
                      <Badge 
                        variant={getScoreBadgeVariant(session.performance?.score || 0)}
                        className="text-xs"
                      >
                        {getScoreLabel(session.performance?.score || 0)}
                      </Badge>
                    </div>

                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocation(`/results/${session.id}`);
                      }}
                      data-testid={`button-view-results-${session.id}`}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Results
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
