import { HomeHero } from "@/components/home-hero";
import { HomeFeatures } from "@/components/home-features";
import { HomeHowItWorks } from "@/components/home-how-it-works";
import { Navbar } from "@/components/navbar";
import { Leaderboard } from "@/components/leaderboard";
import { AchievementsDisplay } from "@/components/achievements-display";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, TrendingUp, Award, Sparkles, Lightbulb } from "lucide-react";
import { UserProgress } from "@shared/schema";
import { useLocation } from "wouter";

export default function Home() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: progress, isLoading: progressLoading } = useQuery<UserProgress>({
    queryKey: ["/api/progress"],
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
      value: `${progress?.currentStreak || 0} ${(progress?.currentStreak || 0) === 1 ? 'day' : 'days'}`,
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

        {/* Personalized Feedback Summary */}
        {feedbackLoading ? (
          <Card className="mb-8 p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="text-muted-foreground">Generating insights...</p>
            </div>
          </Card>
        ) : feedbackSummary && feedbackSummary.nextSteps ? (
          <Card className="mb-8 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5 p-6" data-testid="feedback-summary-card">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <Lightbulb className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="mb-2 font-semibold text-foreground" data-testid="feedback-insight">
                  {feedbackSummary.overallInsight}
                </h3>
                <p className="text-sm text-muted-foreground" data-testid="feedback-next-steps">
                  💡 {feedbackSummary.nextSteps}
                </p>
              </div>
            </div>
          </Card>
        ) : null}

        {/* How This Application Works */}
        <div className="mb-8">
          <h2 className="mb-6 font-serif text-3xl font-bold text-foreground">How This Application Works</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-semibold text-foreground">1. Choose a Case</h3>
              <p className="text-sm text-muted-foreground">
                Browse our library of 40+ business cases across Finance, Marketing, Operations, and Strategy
              </p>
            </Card>
            
            <Card className="p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-semibold text-foreground">2. Solve with AI Guidance</h3>
              <p className="text-sm text-muted-foreground">
                Get real-time hints and feedback as you work through the case, just like a real consulting interview
              </p>
            </Card>
            
            <Card className="p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-semibold text-foreground">3. Track Your Progress</h3>
              <p className="text-sm text-muted-foreground">
                Review detailed performance feedback and watch your consulting skills improve over time
              </p>
            </Card>
          </div>
        </div>

        {/* Gamification Section */}
        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          <AchievementsDisplay />
          <Leaderboard limit={10} />
        </div>
      </div>
    </div>
  );
}
