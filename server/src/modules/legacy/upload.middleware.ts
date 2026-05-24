import multer from "multer";
import path from "path";
import { Request } from "express";
import { LegacyResumeService } from "./resume.service";

LegacyResumeService.ensureUploadDir();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    LegacyResumeService.ensureUploadDir();
    cb(null, path.join(process.cwd(), "uploads"));
  },
  filename: (req: Request, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${req.user!.id}-${Date.now()}${ext}`;
    cb(null, unique);
  },
});

const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  const allowed = [".pdf", ".doc", ".docx"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error("Only PDF, DOC, DOCX files are allowed"));
};

export const resumeUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
