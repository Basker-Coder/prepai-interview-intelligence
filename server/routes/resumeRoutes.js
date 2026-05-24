const express = require("express");
const router = express.Router();
const { uploadResume, getResume, deleteResume } = require("../controllers/resumeController");
const { protect } = require("../middleware/auth");

router.use(protect);

// POST   /api/resume       – Upload resume
router.post("/", uploadResume);

// GET    /api/resume       – Get resume info
router.get("/", getResume);

// DELETE /api/resume       – Delete resume
router.delete("/", deleteResume);

module.exports = router;
