const Interview = require("../models/Interview");

/**
 * GET /api/analytics
 * Returns aggregated stats for the logged-in user's interviews.
 */
const getAnalytics = async (req, res) => {
    try {
        const interviews = await Interview.find({ user: req.user._id });

        const total = interviews.length;
        const completed = interviews.filter((i) => i.status === "completed").length;
        const inProgress = interviews.filter((i) => i.status === "in-progress").length;
        const pending = interviews.filter((i) => i.status === "pending").length;

        // Average score across all completed sessions
        const completedList = interviews.filter((i) => i.averageScore !== null);
        const avgScore =
            completedList.length > 0
                ? parseFloat(
                      (completedList.reduce((s, i) => s + i.averageScore, 0) / completedList.length).toFixed(1)
                  )
                : 0;

        // Score over time (last 10 completed interviews)
        const scoreHistory = interviews
            .filter((i) => i.status === "completed" && i.averageScore !== null)
            .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt))
            .slice(-10)
            .map((i) => ({
                title: i.title,
                date: i.completedAt,
                score: i.averageScore,
                difficulty: i.difficulty
            }));

        // Role distribution
        const roleMap = {};
        interviews.forEach((i) => {
            roleMap[i.jobRole] = (roleMap[i.jobRole] || 0) + 1;
        });
        const roleDistribution = Object.entries(roleMap).map(([role, count]) => ({ role, count }));

        // Difficulty breakdown
        const diffMap = { Easy: 0, Medium: 0, Hard: 0 };
        interviews.forEach((i) => { if (diffMap[i.difficulty] !== undefined) diffMap[i.difficulty]++; });

        res.json({
            summary: { total, completed, inProgress, pending, avgScore },
            scoreHistory,
            roleDistribution,
            difficultyBreakdown: diffMap
        });
    } catch (err) {
        console.error("Analytics error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = { getAnalytics };
