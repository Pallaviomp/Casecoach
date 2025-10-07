import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, TrendingUp, Clock } from "lucide-react";
import { Link } from "wouter";

interface PerformanceSummaryProps {
  score: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  timeSpent: number;
}

export function PerformanceSummary({
  score,
  strengths,
  weaknesses,
  recommendations,
  timeSpent,
}: PerformanceSummaryProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-[#27AE60]";
    if (score >= 60) return "text-[#F39C12]";
    return "text-destructive";
  };

  return (
    <div className="space-y-6">
      {/* Score Card */}
      <Card className="p-8 text-center">
        <h2 className="mb-2 font-serif text-2xl font-bold text-foreground">Your Performance</h2>
        <div className={`mb-4 font-serif text-6xl font-bold ${getScoreColor(score)}`} data-testid="text-score">
          {score}%
        </div>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground" data-testid="text-time-spent">
          <Clock className="h-4 w-4" />
          Time Spent: {timeSpent} minutes
        </div>
      </Card>

      {/* Strengths */}
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-[#27AE60]" />
          <h3 className="font-serif text-lg font-bold text-foreground">Strengths</h3>
        </div>
        <ul className="space-y-2">
          {strengths.map((strength, index) => (
            <li key={index} className="flex items-start gap-2 text-sm" data-testid={`strength-${index}`}>
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#27AE60]" />
              <span className="text-foreground">{strength}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Areas for Improvement */}
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <XCircle className="h-5 w-5 text-[#F39C12]" />
          <h3 className="font-serif text-lg font-bold text-foreground">Areas for Improvement</h3>
        </div>
        <ul className="space-y-2">
          {weaknesses.map((weakness, index) => (
            <li key={index} className="flex items-start gap-2 text-sm" data-testid={`weakness-${index}`}>
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F39C12]" />
              <span className="text-foreground">{weakness}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Recommendations */}
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="font-serif text-lg font-bold text-foreground">Recommended Next Steps</h3>
        </div>
        <ul className="space-y-2">
          {recommendations.map((rec, index) => (
            <li key={index} className="flex items-start gap-2 text-sm" data-testid={`recommendation-${index}`}>
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span className="text-foreground">{rec}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="flex gap-4">
        <Link href="/library" className="flex-1">
          <Button variant="outline" className="w-full" data-testid="button-browse-more">
            Browse More Cases
          </Button>
        </Link>
        <Link href="/dashboard" className="flex-1">
          <Button className="w-full" data-testid="button-view-dashboard">
            View Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
