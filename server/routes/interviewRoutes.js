const express = require("express");
const router = express.Router();
const {
    generateInterview,
    getInterviews,
    getInterview,
    submitAnswer,
    deleteInterview
} = require("../controllers/interviewController");
const { protect } = require("../middleware/auth");

// All interview routes are protected
router.use(protect);

// POST   /api/interviews          – Generate new interview
router.post("/", generateInterview);

// GET    /api/interviews          – List all user interviews
router.get("/", getInterviews);

// GET    /api/interviews/:id      – Get single interview
router.get("/:id", getInterview);

// POST   /api/interviews/:id/answer – Submit an answer
router.post("/:id/answer", submitAnswer);

// DELETE /api/interviews/:id      – Delete interview
router.delete("/:id", deleteInterview);

module.exports = router;
