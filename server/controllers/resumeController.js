const multer = require("multer");
const path = require("path");
const fs = require("fs");
const User = require("../models/User");

// ─── Multer Storage Config ────────────────────────────────────────────────────
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, "../uploads");
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const unique = `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`;
        cb(null, unique);
    }
});

const fileFilter = (req, file, cb) => {
    const allowed = [".pdf", ".doc", ".docx"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF, DOC, DOCX files are allowed"), false);
    }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

// ─── Upload Resume ────────────────────────────────────────────────────────────
const uploadResume = [
    upload.single("resume"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({ message: "No file uploaded" });
            }

            // Delete old resume if exists
            const user = await User.findById(req.user._id);
            if (user.resumePath) {
                const oldPath = path.join(__dirname, "../uploads", path.basename(user.resumePath));
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }

            // Save new resume path
            const resumeUrl = `/uploads/${req.file.filename}`;
            const updatedUser = await User.findByIdAndUpdate(
                req.user._id,
                { resumePath: resumeUrl, resumeName: req.file.originalname },
                { new: true }
            ).select("-password");

            res.json({ message: "Resume uploaded successfully", user: updatedUser, resumeUrl });
        } catch (err) {
            console.error("Upload error:", err);
            res.status(500).json({ message: err.message || "Server error" });
        }
    }
];

// ─── Get Resume Info ──────────────────────────────────────────────────────────
const getResume = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("resumePath resumeName");
        if (!user.resumePath) {
            return res.status(404).json({ message: "No resume uploaded yet" });
        }
        res.json({ resumePath: user.resumePath, resumeName: user.resumeName });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

// ─── Delete Resume ────────────────────────────────────────────────────────────
const deleteResume = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user.resumePath) {
            return res.status(404).json({ message: "No resume to delete" });
        }
        const filePath = path.join(__dirname, "../uploads", path.basename(user.resumePath));
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        await User.findByIdAndUpdate(req.user._id, { resumePath: null, resumeName: null });
        res.json({ message: "Resume deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = { uploadResume, getResume, deleteResume };
