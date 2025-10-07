import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Card } from "@/components/ui/card";
import { BookOpen, Clock, TrendingUp, Award } from "lucide-react";
import { UserProgress, CaseSession } from "@shared/schema";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

type ProgressWithSessions = UserProgress & {
  completedSessions?: CaseSession[];
};

export default function Dashboard() {
  const { data: progress, isLoading } = useQuery<ProgressWithSessions>({
    queryKey: ["/api/progress"],
  });

  // Generate performance data from completed sessions
  const performanceData = progress?.completedSessions
    ?.filter(session => session.performance?.score)
    .map((session, index) => ({
      case: index + 1,
      score: session.performance!.score,
      date: new Date(session.completedAt!).toLocaleDateString(),
    })) || [];

  if (isLoading) {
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

  const stats = [
    {
      icon: BookOpen,
      label: "Cases Completed",
      value: progress?.completedCases || 0,
      color: "text-primary",
      testId: "stat-completed"
    },
    {
      icon: Award,
      label: "Average Score",
      value: `${progress?.averageScore || 0}%`,
      color: "text-secondary",
      testId: "stat-average-score"
    },
    {
      icon: Clock,
      label: "Total Time",
      value: `${Math.floor((progress?.totalTimeSpent || 0) / 60)}h ${(progress?.totalTimeSpent || 0) % 60}m`,
      color: "text-[#27AE60]",
      testId: "stat-total-time"
    },
    {
      icon: TrendingUp,
      label: "Current Streak",
      value: "0 days",
      color: "text-destructive",
      testId: "stat-streak"
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <h1 className="mb-2 font-serif text-4xl font-bold text-foreground">Performance Dashboard</h1>
          <p className="text-lg text-muted-foreground">
            Track your progress and identify areas for improvement
          </p>
        </div>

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
                <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-muted ${stat.color}`}>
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
        <Card className="p-6">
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
      </div>
    </div>
  );
}
