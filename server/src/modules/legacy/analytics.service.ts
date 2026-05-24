import { PrepInterview } from "../../models/PrepInterview";

export class LegacyAnalyticsService {
  static async getForUser(userId: string) {
    const interviews = await PrepInterview.find({ user: userId });

    const total = interviews.length;
    const completed = interviews.filter((i) => i.status === "completed").length;
    const inProgress = interviews.filter((i) => i.status === "in-progress").length;
    const pending = interviews.filter((i) => i.status === "pending").length;

    const completedList = interviews.filter((i) => i.averageScore !== null);
    const avgScore =
      completedList.length > 0
        ? parseFloat(
            (
              completedList.reduce((s, i) => s + (i.averageScore || 0), 0) /
              completedList.length
            ).toFixed(1)
          )
        : 0;

    const scoreHistory = interviews
      .filter((i) => i.status === "completed" && i.averageScore !== null)
      .sort(
        (a, b) =>
          new Date(a.completedAt ?? 0).getTime() -
          new Date(b.completedAt ?? 0).getTime()
      )
      .slice(-10)
      .map((i) => ({
        title: i.title,
        date: i.completedAt,
        score: i.averageScore,
        difficulty: i.difficulty,
      }));

    const roleMap: Record<string, number> = {};
    interviews.forEach((i) => {
      roleMap[i.jobRole] = (roleMap[i.jobRole] || 0) + 1;
    });
    const roleDistribution = Object.entries(roleMap).map(([role, count]) => ({
      role,
      count,
    }));

    const diffMap: Record<string, number> = { Easy: 0, Medium: 0, Hard: 0 };
    interviews.forEach((i) => {
      if (diffMap[i.difficulty] !== undefined) diffMap[i.difficulty]++;
    });

    return {
      summary: { total, completed, inProgress, pending, avgScore },
      scoreHistory,
      roleDistribution,
      difficultyBreakdown: diffMap,
    };
  }
}
