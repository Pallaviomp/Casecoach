import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserProgress, CaseSession, Case } from "@shared/schema";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { CaseCard } from "@/components/case-card";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

type ProgressWithSessions = UserProgress & {
  completedSessions?: CaseSession[];
};

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation('/');
    }
  }, [authLoading, isAuthenticated, setLocation]);
  
  const { data: progress, isLoading } = useQuery<ProgressWithSessions>({
    queryKey: ["/api/progress"],
    enabled: isAuthenticated,
  });

  const { data: allCases = [] } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
    enabled: isAuthenticated,
  });

  // Generate performance data from completed sessions
  const performanceData = progress?.completedSessions
    ?.filter(session => session.performance?.score)
    .map((session, index) => ({
      case: index + 1,
      score: session.performance!.score,
      date: new Date(session.completedAt!).toLocaleDateString(),
    })) || [];

  if (authLoading || isLoading) {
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

  if (!isAuthenticated) {
    return null;
  }

  // Get featured cases (top 3 different from completed ones)
  const completedCaseIds = new Set(progress?.completedSessions?.map(s => s.caseId) || []);
  const featuredCases = allCases
    .filter(c => !completedCaseIds.has(c.id))
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <h1 className="mb-2 font-serif text-4xl font-bold text-foreground">Analytics Dashboard</h1>
          <p className="text-lg text-muted-foreground">
            Deep dive into your performance trends and progress
          </p>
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
