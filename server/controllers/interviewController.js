const Interview = require("../models/Interview");

// AI question bank by role (expandable / replace with real AI API later)
const QUESTION_BANK = {
    "Frontend Developer": [
        "Explain the difference between var, let, and const in JavaScript.",
        "What is the Virtual DOM and how does React use it?",
        "How does CSS specificity work? Give examples.",
        "What are React Hooks? Explain useState and useEffect.",
        "What is the difference between == and === in JavaScript?",
        "Explain the concept of closures in JavaScript.",
        "What is the box model in CSS?",
        "What are promises and async/await in JavaScript?",
        "What is CORS and how do you handle it?",
        "Explain event delegation in JavaScript."
    ],
    "Backend Developer": [
        "What is REST and what are its key principles?",
        "Explain the difference between SQL and NoSQL databases.",
        "What is middleware in Express.js?",
        "How does JWT authentication work?",
        "What is the difference between PUT and PATCH HTTP methods?",
        "Explain database indexing and when you should use it.",
        "What is rate limiting and why is it important?",
        "How do you handle errors in an async Express route?",
        "What is connection pooling in databases?",
        "Explain the MVC architecture pattern."
    ],
    "Full Stack Developer": [
        "Explain the difference between client-side and server-side rendering.",
        "What is the event loop in Node.js?",
        "How do you secure a REST API?",
        "What is GraphQL and how does it differ from REST?",
        "Explain the concept of microservices.",
        "What is Docker and why is it useful?",
        "How do you handle state management in a React application?",
        "What is CI/CD and why is it important?",
        "Explain the concept of database normalization.",
        "What are WebSockets and when would you use them?"
    ],
    "Data Scientist": [
        "What is the difference between supervised and unsupervised learning?",
        "Explain overfitting and how to prevent it.",
        "What is cross-validation?",
        "Explain the bias-variance tradeoff.",
        "What is gradient descent?",
        "What are the assumptions of linear regression?",
        "Explain the concept of feature engineering.",
        "What is a confusion matrix?",
        "What is the difference between L1 and L2 regularization?",
        "Explain how a Random Forest works."
    ],
    "Default": [
        "Tell me about yourself and your experience.",
        "What are your greatest strengths?",
        "What is your biggest weakness and how are you working on it?",
        "Where do you see yourself in 5 years?",
        "Why do you want to work in this role?",
        "Describe a challenging project and how you overcame obstacles.",
        "How do you prioritize tasks under pressure?",
        "Tell me about a time you worked effectively in a team.",
        "How do you keep your technical skills up to date?",
        "Do you have any questions for us?"
    ]
};

/** Pick N random questions for a given role */
const getQuestionsForRole = (role, count = 5) => {
    const pool = QUESTION_BANK[role] || QUESTION_BANK["Default"];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, pool.length));
};

// ─── Generate Interview ───────────────────────────────────────────────────────
const generateInterview = async (req, res) => {
    try {
        const { jobRole, difficulty, questionCount = 5 } = req.body;

        if (!jobRole) {
            return res.status(400).json({ message: "Job role is required" });
        }

        const rawQuestions = getQuestionsForRole(jobRole, questionCount);
        const questions = rawQuestions.map((q) => ({ question: q, answer: "", score: null, feedback: "" }));

        const interview = await Interview.create({
            user: req.user._id,
            title: `${jobRole} Interview`,
            jobRole,
            difficulty: difficulty || "Medium",
            questions,
            totalQuestions: questions.length,
            status: "pending"
        });

        res.status(201).json({ message: "Interview created", interview });
    } catch (err) {
        console.error("Generate interview error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

// ─── Get All Interviews for User ──────────────────────────────────────────────
const getInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .select("-questions"); // exclude questions for list view

        res.json(interviews);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

// ─── Get Single Interview ─────────────────────────────────────────────────────
const getInterview = async (req, res) => {
    try {
        const interview = await Interview.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!interview) {
            return res.status(404).json({ message: "Interview not found" });
        }

        res.json(interview);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

// ─── Submit Answer ────────────────────────────────────────────────────────────
const submitAnswer = async (req, res) => {
    try {
        const { questionIndex, answer } = req.body;
        const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });

        if (!interview) {
            return res.status(404).json({ message: "Interview not found" });
        }
        if (questionIndex < 0 || questionIndex >= interview.questions.length) {
            return res.status(400).json({ message: "Invalid question index" });
        }

        // Simple scoring based on answer length (replace with AI scoring later)
        const wordCount = answer.trim().split(/\s+/).length;
        const score = Math.min(10, Math.max(1, Math.round(wordCount / 5)));
        const feedback =
            wordCount < 10 ? "Your answer is too brief. Try to elaborate more."
            : wordCount < 30 ? "Good start! Add more detail and examples."
            : "Well answered! Keep practicing for consistency.";

        interview.questions[questionIndex].answer = answer;
        interview.questions[questionIndex].score = score;
        interview.questions[questionIndex].feedback = feedback;
        interview.answeredQuestions = interview.questions.filter((q) => q.answer).length;
        interview.status = "in-progress";

        // If all answered → mark complete
        if (interview.answeredQuestions === interview.totalQuestions) {
            const totalScore = interview.questions.reduce((sum, q) => sum + (q.score || 0), 0);
            interview.averageScore = parseFloat((totalScore / interview.totalQuestions).toFixed(1));
            interview.status = "completed";
            interview.completedAt = new Date();
        }

        await interview.save();
        res.json({ message: "Answer submitted", interview });
    } catch (err) {
        console.error("Submit answer error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

// ─── Delete Interview ─────────────────────────────────────────────────────────
const deleteInterview = async (req, res) => {
    try {
        const interview = await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!interview) {
            return res.status(404).json({ message: "Interview not found" });
        }
        res.json({ message: "Interview deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = { generateInterview, getInterviews, getInterview, submitAnswer, deleteInterview };
