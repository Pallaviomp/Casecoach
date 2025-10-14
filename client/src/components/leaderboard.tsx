import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardEntry {
  user: {
    id: string;
    username: string | null;
    email: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
  progress: {
    totalPoints: number;
    completedCases: number;
    averageScore: number;
    currentStreak: number;
  };
}

interface LeaderboardProps {
  limit?: number;
}

export function Leaderboard({ limit = 10 }: LeaderboardProps) {
  const { data: leaderboard, isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard", limit],
  });

  if (isLoading) {
    return (
      <Card data-testid="card-leaderboard">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="h-10 w-10 bg-muted rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-24 bg-muted rounded" />
                </div>
                <div className="h-6 w-16 bg-muted rounded" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!leaderboard || leaderboard.length === 0) {
    return (
      <Card data-testid="card-leaderboard">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Be the first to climb the leaderboard!
          </p>
        </CardContent>
      </Card>
    );
  }

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-5 w-5 text-yellow-500" data-testid="icon-first-place" />;
    if (index === 1) return <Medal className="h-5 w-5 text-gray-400" data-testid="icon-second-place" />;
    if (index === 2) return <Medal className="h-5 w-5 text-amber-600" data-testid="icon-third-place" />;
    return <span className="text-sm font-medium text-muted-foreground w-5 text-center">{index + 1}</span>;
  };

  const getInitials = (entry: LeaderboardEntry) => {
    if (entry.user.firstName && entry.user.lastName) {
      return `${entry.user.firstName[0]}${entry.user.lastName[0]}`.toUpperCase();
    }
    if (entry.user.username) {
      return entry.user.username.substring(0, 2).toUpperCase();
    }
    return entry.user.email.substring(0, 2).toUpperCase();
  };

  const getDisplayName = (entry: LeaderboardEntry) => {
    if (entry.user.firstName && entry.user.lastName) {
      return `${entry.user.firstName} ${entry.user.lastName}`;
    }
    if (entry.user.username) {
      return entry.user.username;
    }
    return entry.user.email.split('@')[0];
  };

  return (
    <Card data-testid="card-leaderboard">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {leaderboard.map((entry, index) => (
            <div
              key={entry.user.id}
              className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${
                index < 3 ? 'bg-muted/50' : ''
              }`}
              data-testid={`leaderboard-entry-${index}`}
            >
              <div className="flex items-center justify-center w-8">
                {getRankIcon(index)}
              </div>
              
              <Avatar className="h-10 w-10" data-testid={`avatar-${entry.user.id}`}>
                <AvatarImage src={entry.user.profileImageUrl || undefined} />
                <AvatarFallback>{getInitials(entry)}</AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="font-medium truncate" data-testid={`name-${entry.user.id}`}>
                  {getDisplayName(entry)}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span data-testid={`cases-${entry.user.id}`}>{entry.progress.completedCases} cases</span>
                  <span>•</span>
                  <span data-testid={`avg-score-${entry.user.id}`}>{entry.progress.averageScore}% avg</span>
                  {entry.progress.currentStreak > 0 && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1" data-testid={`streak-${entry.user.id}`}>
                        🔥 {entry.progress.currentStreak}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <Badge variant="secondary" data-testid={`points-${entry.user.id}`}>
                {entry.progress.totalPoints.toLocaleString()} pts
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
