import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Case } from "@shared/schema";
import { Clock, TrendingUp, Target, CheckCircle2, LogIn } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface CasePreviewDialogProps {
  case: Case | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CasePreviewDialog({ case: caseData, open, onOpenChange }: CasePreviewDialogProps) {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const startSessionMutation = useMutation({
    mutationFn: async () => {
      if (!caseData) return;
      const response = await apiRequest("POST", "/api/sessions/start", { caseId: caseData.id });
      return response.json();
    },
    onSuccess: (data) => {
      if (caseData) {
        setLocation(`/case/${caseData.id}`);
        onOpenChange(false);
      }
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

  if (!caseData) return null;

  const difficultyColors: Record<string, string> = {
    Beginner: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    Intermediate: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    Advanced: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
  };

  const handleStartSolving = () => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    startSessionMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="dialog-case-preview">
        <DialogHeader>
          <DialogTitle className="font-serif text-3xl" data-testid="text-preview-title">
            {caseData.title}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Case preview with details and objectives
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Meta Information */}
          <div className="flex flex-wrap gap-3">
            <Badge variant="secondary" className={difficultyColors[caseData.difficulty]} data-testid="badge-difficulty">
              <TrendingUp className="mr-1 h-3 w-3" />
              {caseData.difficulty}
            </Badge>
            <Badge variant="outline" data-testid="badge-department">
              {caseData.department}
            </Badge>
            <Badge variant="outline" data-testid="badge-industry">
              {caseData.industry}
            </Badge>
            <Badge variant="outline" data-testid="badge-time">
              <Clock className="mr-1 h-3 w-3" />
              {caseData.estimatedTime}
            </Badge>
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-2 font-semibold text-lg">Case Overview</h3>
            <p className="text-muted-foreground leading-relaxed" data-testid="text-description">
              {caseData.description}
            </p>
          </div>

          {/* Context */}
          <div>
            <h3 className="mb-2 font-semibold text-lg">Background</h3>
            <p className="text-muted-foreground leading-relaxed" data-testid="text-context">
              {caseData.context}
            </p>
          </div>

          {/* Objectives */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-lg">
              <Target className="h-5 w-5 text-primary" />
              Learning Objectives
            </h3>
            <ul className="space-y-2">
              {caseData.objectives.map((objective, index) => (
                <li key={index} className="flex items-start gap-2" data-testid={`objective-${index}`}>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-muted-foreground">{objective}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            {isAuthenticated ? (
              <Button
                size="lg"
                onClick={handleStartSolving}
                disabled={startSessionMutation.isPending}
                className="flex-1"
                data-testid="button-start-solving-preview"
              >
                {startSessionMutation.isPending ? "Starting..." : "Start Solving"}
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => window.location.href = "/api/login"}
                className="flex-1 gap-2"
                data-testid="button-login-to-start"
              >
                <LogIn className="h-4 w-4" />
                Log In to Start
              </Button>
            )}
            <Button
              size="lg"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-preview"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
