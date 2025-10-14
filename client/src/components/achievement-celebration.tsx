import { useEffect } from "react";
import Confetti from "react-confetti";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ACHIEVEMENT_TYPES } from "@shared/schema";
import { Trophy, X } from "lucide-react";

interface AchievementCelebrationProps {
  unlockedAchievements: string[];
  isOpen: boolean;
  onClose: () => void;
}

export function AchievementCelebration({ unlockedAchievements, isOpen, onClose }: AchievementCelebrationProps) {
  useEffect(() => {
    // Auto-close after 5 seconds
    if (isOpen && unlockedAchievements.length > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, unlockedAchievements, onClose]);

  if (!isOpen || unlockedAchievements.length === 0) {
    return null;
  }

  const achievements = unlockedAchievements
    .map(type => Object.values(ACHIEVEMENT_TYPES).find(a => a.type === type))
    .filter(Boolean);

  return (
    <>
      <Confetti
        numberOfPieces={200}
        recycle={false}
        gravity={0.3}
        data-testid="confetti-celebration"
      />
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent 
          className="sm:max-w-md"
          data-testid="dialog-achievement-celebration"
        >
          <div className="absolute right-4 top-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-celebration"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="text-center py-6">
            <div className="mb-4">
              <Trophy className="h-16 w-16 text-primary mx-auto" data-testid="icon-trophy" />
            </div>
            
            <h2 className="font-serif text-2xl font-bold text-foreground mb-2" data-testid="title-celebration">
              {achievements.length === 1 ? 'Achievement Unlocked!' : 'Achievements Unlocked!'}
            </h2>
            
            <p className="text-sm text-muted-foreground mb-6">
              Congratulations! You've earned new achievements!
            </p>

            <div className="space-y-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement!.type}
                  className="p-4 rounded-lg border border-primary/20 bg-primary/5"
                  data-testid={`achievement-unlocked-${achievement!.type}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-4xl" data-testid={`icon-${achievement!.type}`}>
                      {achievement!.icon}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold text-foreground" data-testid={`name-${achievement!.type}`}>
                        {achievement!.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {achievement!.description}
                      </p>
                    </div>
                    <Badge variant="default" data-testid={`points-${achievement!.type}`}>
                      +{achievement!.points} pts
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            <Button
              onClick={onClose}
              className="mt-6 w-full"
              data-testid="button-continue"
            >
              Continue
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
