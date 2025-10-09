import { HomeHero } from "@/components/home-hero";
import { HomeFeatures } from "@/components/home-features";
import { HomeHowItWorks } from "@/components/home-how-it-works";
import { Navbar } from "@/components/navbar";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, TrendingUp, Award, Sparkles, Lightbulb, Target, CheckCircle2 } from "lucide-react";
import { UserProgress, CaseSession, Case } from "@shared/schema";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { CaseCard } from "@/components/case-card";
import { useLocation } from "wouter";

type ProgressWithSessions = UserProgress & {
  completedSessions?: CaseSession[];
};

export default function Home() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: progress, isLoading: progressLoading } = useQuery<ProgressWithSessions>({
    queryKey: ["/api/progress"],
    enabled: isAuthenticated,
  });

  const { data: allCases = [] } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
    enabled: isAuthenticated,
  });

  const { data: feedbackSummary, isLoading: feedbackLoading } = useQuery<{
    overallInsight: string;
    keyStrengths: string[];
    focusAreas: string[];
    nextSteps: string;
  }>({
    queryKey: ["/api/feedback-summary"],
    enabled: isAuthenticated,
  });

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show landing page for non-authenticated users
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <HomeHero />
        <HomeFeatures />
        <HomeHowItWorks />
        
        {/* CTA Section */}
        <section className="bg-black py-24 text-white">
          <div className="container mx-auto max-w-4xl px-6 text-center">
            <h2 className="font-serif text-4xl font-bold md:text-5xl">
              Ready to Master Business Cases?
            </h2>
            <p className="mt-4 text-lg text-white/90">
              Start practicing today with our AI-powered consulting interview simulator
            </p>
            <div className="mt-8">
              <a href="/library">
                <button 
                  className="bg-primary px-8 py-4 text-lg font-semibold text-white hover-elevate active-elevate-2 rounded-lg transition-all"
                  data-testid="button-cta-browse"
                >
                  Browse Case Library
                </button>
              </a>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Show dashboard for authenticated users
  // Generate performance data from completed sessions
  const performanceData = progress?.completedSessions
    ?.filter(session => session.performance?.score)
    .map((session, index) => ({
      case: index + 1,
      score: session.performance!.score,
      date: new Date(session.completedAt!).toLocaleDateString(),
    })) || [];

  if (progressLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // Get featured cases (top 3 different from completed ones)
  const completedCaseIds = new Set(progress?.completedSessions?.map(s => s.caseId) || []);
  const featuredCases = allCases
    .filter(c => !completedCaseIds.has(c.id))
    .slice(0, 3);

  const stats = [
    {
      icon: BookOpen,
      label: "Cases Completed",
      value: progress?.completedCases || 0,
      color: "text-primary",
      bgColor: "bg-primary/10",
      testId: "stat-completed"
    },
    {
      icon: Award,
      label: "Average Score",
      value: `${progress?.averageScore || 0}%`,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      testId: "stat-average-score"
    },
    {
      icon: Clock,
      label: "Total Time",
      value: `${Math.floor((progress?.totalTimeSpent || 0) / 60)}h ${(progress?.totalTimeSpent || 0) % 60}m`,
      color: "text-amber-600",
      bgColor: "bg-amber-100",
      testId: "stat-total-time"
    },
    {
      icon: TrendingUp,
      label: "Current Streak",
      value: "0 days",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      testId: "stat-streak"
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto max-w-7xl px-6 py-12">
        {/* Hero CTA Section */}
        <Card className="mb-8 bg-gradient-to-r from-primary/10 to-secondary/10 p-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex-1">
              <h2 className="mb-2 font-serif text-3xl font-bold text-foreground">
                Ready to Practice?
              </h2>
              <p className="text-lg text-muted-foreground">
                Start solving business cases and improve your consulting skills
              </p>
            </div>
            <Button 
              size="lg"
              onClick={() => setLocation('/library')}
              data-testid="button-start-solving"
              className="gap-2"
            >
              <Sparkles className="h-5 w-5" />
              Start Solving Cases
            </Button>
          </div>
        </Card>

        <div className="mb-8">
          <h1 className="mb-2 font-serif text-4xl font-bold text-foreground">Performance Dashboard</h1>
          <p className="text-lg text-muted-foreground">
            Track your progress and identify areas for improvement
          </p>
        </div>

        {/* Personalized Feedback Summary */}
        {feedbackLoading ? (
          <Card className="mb-8 p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="text-muted-foreground">Generating your personalized feedback...</p>
            </div>
          </Card>
        ) : feedbackSummary ? (
          <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 p-6" data-testid="feedback-summary-card">
            <div className="mb-4 flex items-center gap-2">
              <Lightbulb className="h-6 w-6 text-primary" />
              <h2 className="font-serif text-2xl font-bold text-foreground">Your Personalized Feedback</h2>
            </div>
            
            <p className="mb-6 text-lg text-foreground" data-testid="feedback-insight">
              {feedbackSummary.overallInsight}
            </p>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Key Strengths */}
              {feedbackSummary.keyStrengths.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <h3 className="font-semibold text-foreground">Key Strengths</h3>
                  </div>
                  <ul className="space-y-2">
                    {feedbackSummary.keyStrengths.map((strength, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-muted-foreground" data-testid={`strength-${idx}`}>
                        <span className="mt-1 text-green-600">•</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Focus Areas */}
              {feedbackSummary.focusAreas.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <Target className="h-5 w-5 text-amber-600" />
                    <h3 className="font-semibold text-foreground">Focus Areas</h3>
                  </div>
                  <ul className="space-y-2">
                    {feedbackSummary.focusAreas.map((area, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-muted-foreground" data-testid={`focus-area-${idx}`}>
                        <span className="mt-1 text-amber-600">•</span>
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Next Steps */}
            {feedbackSummary.nextSteps && (
              <div className="mt-6 rounded-lg bg-background/50 p-4">
                <p className="text-sm font-semibold text-foreground">💡 Next Steps:</p>
                <p className="mt-1 text-sm text-muted-foreground" data-testid="feedback-next-steps">
                  {feedbackSummary.nextSteps}
                </p>
              </div>
            )}
          </Card>
        ) : null}

        {/* Stats Grid */}
        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6" data-testid={stat.testId}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className={`mt-1 font-serif text-3xl font-bold ${stat.color}`}>
                    {stat.value}
                  </p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-full ${stat.bgColor} ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Performance Chart */}
        <Card className="mb-8 p-6">
          <h2 className="mb-6 font-serif text-2xl font-bold text-foreground">Performance Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="case" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--card))", 
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px"
                }}
              />
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Department Performance */}
        <Card className="mb-8 p-6">
          <h2 className="mb-6 font-serif text-2xl font-bold text-foreground">Department Performance</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Object.entries(progress?.departmentStats || {}).map(([dept, count]) => (
              <div key={dept} className="rounded-lg border p-4" data-testid={`dept-${dept.toLowerCase()}`}>
                <p className="text-sm font-semibold text-muted-foreground">{dept}</p>
                <p className="mt-1 font-serif text-2xl font-bold text-foreground">{count}</p>
                <p className="text-xs text-muted-foreground">cases completed</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Featured Cases */}
        {featuredCases.length > 0 && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl font-bold text-foreground">Recommended Cases</h2>
                <p className="text-muted-foreground">Start with these curated cases</p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setLocation('/library')}
                data-testid="button-view-all-cases"
              >
                View All Cases
              </Button>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredCases.map((caseItem) => (
                <CaseCard key={caseItem.id} case={caseItem} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
