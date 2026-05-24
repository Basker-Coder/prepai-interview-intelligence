export const SPECIALIZATIONS = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "DevOps",
  "Cloud Engineering",
  "AI/ML Engineering",
  "Data Science",
  "Cybersecurity",
  "Mobile App Development",
  "UI/UX Engineering",
  "Blockchain",
  "QA Automation",
  "Site Reliability Engineering",
  "System Design",
  "Database Engineering",
] as const;

export type Specialization = (typeof SPECIALIZATIONS)[number];

export const EXPERIENCE_LEVELS = [
  "intern",
  "entry",
  "mid",
  "senior",
  "lead",
  "principal",
] as const;

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const INTERVIEW_TYPES = [
  "technical",
  "hr",
  "behavioral",
  "coding",
  "system_design",
  "mixed",
] as const;

export type InterviewType = (typeof INTERVIEW_TYPES)[number];
