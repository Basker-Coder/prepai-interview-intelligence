const mongoose = require("mongoose");

// Sub-schema for each Q&A pair
const questionSchema = new mongoose.Schema({
    question: { type: String, required: true },
    answer: { type: String, default: "" },
    score: { type: Number, default: null },      // 0-10 AI-evaluated score
    feedback: { type: String, default: "" }
});

const interviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title: {
            type: String,
            required: true
        },
        jobRole: {
            type: String,
            required: true
        },
        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            default: "Medium"
        },
        questions: [questionSchema],
        // Overall stats
        totalQuestions: { type: Number, default: 0 },
        answeredQuestions: { type: Number, default: 0 },
        averageScore: { type: Number, default: null },
        // Status
        status: {
            type: String,
            enum: ["pending", "in-progress", "completed"],
            default: "pending"
        },
        completedAt: { type: Date, default: null }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Interview", interviewSchema);
