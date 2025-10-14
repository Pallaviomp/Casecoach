import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ACHIEVEMENT_TYPES } from "@shared/schema";
import { Trophy } from "lucide-react";

interface Achievement {
  id: string;
  userId: string;
  achievementType: string;
  unlockedAt: string;
}

export function AchievementsDisplay() {
  const { data: achievements, isLoading } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
  });

  if (isLoading) {
    return (
      <Card data-testid="card-achievements">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            Your Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-24 bg-muted rounded-lg" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const unlockedTypes = new Set(achievements?.map(a => a.achievementType) || []);

  const achievementsList = Object.values(ACHIEVEMENT_TYPES);

  return (
    <Card data-testid="card-achievements">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          Achievements ({achievements?.length || 0}/{achievementsList.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {achievementsList.map((achievement) => {
            const isUnlocked = unlockedTypes.has(achievement.type);
            return (
              <div
                key={achievement.type}
                className={`p-4 rounded-lg border transition-all ${
                  isUnlocked
                    ? 'bg-primary/5 border-primary/20'
                    : 'bg-muted/30 border-muted opacity-50'
                }`}
                data-testid={`achievement-${achievement.type}`}
              >
                <div className="text-center space-y-2">
                  <div className="text-3xl" data-testid={`icon-${achievement.type}`}>
                    {achievement.icon}
                  </div>
                  <p className="font-medium text-sm" data-testid={`name-${achievement.type}`}>
                    {achievement.name}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {achievement.description}
                  </p>
                  {isUnlocked && (
                    <Badge variant="default" className="text-xs" data-testid={`badge-${achievement.type}`}>
                      +{achievement.points} pts
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
