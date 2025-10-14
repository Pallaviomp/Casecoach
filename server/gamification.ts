import { type IStorage } from "./storage";
import { ACHIEVEMENT_TYPES, type UserProgress, type CaseSession, type Case } from "@shared/schema";

/**
 * Calculate streaks based on last active date
 */
export function calculateStreak(lastActiveDate: string | null | undefined, completionDate: Date): { currentStreak: number; longestStreak: number } {
  const today = new Date(completionDate);
  today.setHours(0, 0, 0, 0);

  if (!lastActiveDate) {
    // First case ever completed
    return { currentStreak: 1, longestStreak: 1 };
  }

  const lastActive = new Date(lastActiveDate);
  lastActive.setHours(0, 0, 0, 0);

  const daysDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

  if (daysDiff === 0) {
    // Same day - streak continues but doesn't increment
    return { currentStreak: 0, longestStreak: 0 }; // Return 0 to indicate no change needed
  } else if (daysDiff === 1) {
    // Consecutive day - increment streak
    return { currentStreak: 1, longestStreak: 0 }; // Will be added to current
  } else {
    // Streak broken - reset to 1
    return { currentStreak: 1, longestStreak: 0 };
  }
}

/**
 * Calculate points earned from a completed case
 */
export function calculatePoints(
  score: number,
  timeSpent: number,
  estimatedTime: number,
  usedFrameworks: boolean
): number {
  let points = 0;

  // Base points from score (0-100 points)
  points += score;

  // Time bonus: completed faster than estimated (0-50 points)
  if (timeSpent < estimatedTime) {
    const timeSavingsRatio = 1 - (timeSpent / estimatedTime);
    if (timeSavingsRatio >= 0.3) {
      // 30% or faster
      points += 50;
    } else if (timeSavingsRatio >= 0.15) {
      // 15-30% faster
      points += 25;
    }
  }

  // Framework usage bonus (25 points)
  if (usedFrameworks) {
    points += 25;
  }

  return Math.round(points);
}

/**
 * Check and unlock achievements for a user
 */
export async function checkAndUnlockAchievements(
  storage: IStorage,
  userId: string,
  session: CaseSession,
  caseData: Case,
  progress: UserProgress,
  allUserSessions: CaseSession[]
): Promise<string[]> {
  const unlockedAchievements: string[] = [];

  // Helper to check and unlock
  const tryUnlock = async (achievementType: string) => {
    const hasAchievement = await storage.checkAchievement(userId, achievementType);
    if (!hasAchievement) {
      await storage.createAchievement({ userId, achievementType });
      unlockedAchievements.push(achievementType);
    }
  };

  // FIRST_CASE: Complete first case
  if (progress.completedCases === 1) {
    await tryUnlock('FIRST_CASE');
  }

  // PERFECT_SCORE: Score 95% or higher
  if (session.performance && session.performance.score >= 95) {
    await tryUnlock('PERFECT_SCORE');
  }

  // SPEED_DEMON: Complete 30% faster than estimated
  if (session.performance) {
    const timeRatio = session.performance.timeSpent / caseData.estimatedTime;
    if (timeRatio <= 0.7) {
      await tryUnlock('SPEED_DEMON');
    }
  }

  // STREAK achievements
  if (progress.currentStreak >= 30) {
    await tryUnlock('STREAK_30');
  } else if (progress.currentStreak >= 7) {
    await tryUnlock('STREAK_7');
  } else if (progress.currentStreak >= 3) {
    await tryUnlock('STREAK_3');
  }

  // DEPARTMENT_MASTER: Check if completed all cases in a department
  const allCases = await storage.getAllCases();
  const departmentCases = allCases.filter(c => c.department === caseData.department);
  const userCompletedInDept = allUserSessions.filter(s => {
    const sessionCase = allCases.find(c => c.id === s.caseId);
    return sessionCase?.department === caseData.department && s.status === 'completed';
  });

  if (userCompletedInDept.length >= departmentCases.length) {
    const achievementMap: Record<string, string> = {
      'Finance': 'DEPARTMENT_MASTER_FINANCE',
      'Marketing': 'DEPARTMENT_MASTER_MARKETING',
      'Operations': 'DEPARTMENT_MASTER_OPERATIONS',
      'Strategy': 'DEPARTMENT_MASTER_STRATEGY'
    };
    const achievementType = achievementMap[caseData.department];
    if (achievementType) {
      await tryUnlock(achievementType);
    }
  }

  // CASE_MARATHON: Complete 5 cases in one day
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCompletions = allUserSessions.filter(s => {
    if (!s.completedAt) return false;
    const completedDate = new Date(s.completedAt);
    completedDate.setHours(0, 0, 0, 0);
    return completedDate.getTime() === today.getTime() && s.status === 'completed';
  });

  if (todayCompletions.length >= 5) {
    await tryUnlock('CASE_MARATHON');
  }

  // CENTURY_CLUB: Complete 100 cases
  if (progress.completedCases >= 100) {
    await tryUnlock('CENTURY_CLUB');
  }

  // FRAMEWORK_EXPERT: Use frameworks in 10 cases (we'll track this manually for now)
  // This would require tracking framework usage in sessions - simplified for now

  return unlockedAchievements;
}

/**
 * Update user progress with gamification data after completing a case
 */
export async function updateProgressWithGamification(
  storage: IStorage,
  userId: string,
  session: CaseSession,
  caseData: Case
): Promise<{ unlockedAchievements: string[] }> {
  // Get current progress
  let progress = await storage.getProgress(userId);
  
  if (!progress) {
    // Create initial progress if doesn't exist
    progress = await storage.createProgress({
      userId,
      completedCases: 0,
      averageScore: 0,
      totalTimeSpent: 0,
      departmentStats: { Finance: 0, Marketing: 0, Operations: 0, Strategy: 0 },
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      totalPoints: 0
    });
  }

  // Calculate new values
  const completedCases = progress.completedCases + 1;
  const score = session.performance?.score || 0;
  const timeSpent = session.performance?.timeSpent || 0;
  
  // Calculate average score
  const totalScore = (progress.averageScore * progress.completedCases) + score;
  const averageScore = Math.round(totalScore / completedCases);
  
  // Update department stats
  const departmentStats = { ...progress.departmentStats };
  if (caseData.department in departmentStats) {
    departmentStats[caseData.department as keyof typeof departmentStats] += 1;
  }

  // Calculate streak
  const completionDate = new Date();
  const streakCalc = calculateStreak(progress.lastActiveDate, completionDate);
  
  let currentStreak = progress.currentStreak;
  let longestStreak = progress.longestStreak;
  
  if (streakCalc.currentStreak > 0) {
    // Add to current streak or reset
    if (streakCalc.currentStreak === 1 && calculateStreak(progress.lastActiveDate, completionDate).currentStreak === 1) {
      // Check if this is a continuation (consecutive day) or reset
      const lastActive = progress.lastActiveDate ? new Date(progress.lastActiveDate) : null;
      if (lastActive) {
        const today = new Date(completionDate);
        today.setHours(0, 0, 0, 0);
        lastActive.setHours(0, 0, 0, 0);
        const daysDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          // Consecutive day
          currentStreak = progress.currentStreak + 1;
        } else if (daysDiff > 1) {
          // Streak broken
          currentStreak = 1;
        }
        // If daysDiff === 0, same day, keep current streak
      } else {
        currentStreak = 1;
      }
    }
    
    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
    }
  }

  // Calculate points
  const pointsEarned = calculatePoints(
    score,
    timeSpent,
    caseData.estimatedTime,
    (caseData.frameworks && caseData.frameworks.length > 0) // Simplified framework check
  );

  // Update progress
  const updatedProgress = await storage.updateProgress(userId, {
    completedCases,
    averageScore,
    totalTimeSpent: progress.totalTimeSpent + timeSpent,
    departmentStats,
    currentStreak,
    longestStreak,
    lastActiveDate: completionDate.toISOString(),
    totalPoints: progress.totalPoints + pointsEarned
  });

  // Check and unlock achievements
  const allUserSessions = await storage.getSessionsByUserId(userId);
  const unlockedAchievements = await checkAndUnlockAchievements(
    storage,
    userId,
    session,
    caseData,
    updatedProgress!,
    allUserSessions
  );

  return { unlockedAchievements };
}
