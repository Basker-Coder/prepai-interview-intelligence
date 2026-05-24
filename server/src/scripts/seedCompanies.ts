import dotenv from "dotenv";
import mongoose from "mongoose";
import { Company } from "../models/Company";

dotenv.config();

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const COMPANIES = [
  "Google", "Amazon", "Microsoft", "Meta", "Netflix", "Uber", "Adobe",
  "Salesforce", "Nvidia", "Oracle", "IBM", "Intel", "Cisco", "SAP", "Zoho",
  "TCS", "Infosys", "Wipro", "Accenture", "Cognizant", "Capgemini", "Deloitte",
  "Flipkart", "Swiggy", "Razorpay", "PayPal", "OpenAI", "Atlassian", "Airbnb",
  "Spotify", "LinkedIn", "ServiceNow", "VMware",
];

const FAANG_STYLE = {
  category: "big-tech",
  interviewStyle: "structured-technical",
  dsaImportance: 9,
  systemDesignImportance: 8,
  behavioralFocus: 7,
  communicationFocus: 8,
  preferredTechnologies: ["Java", "Python", "Go", "C++"],
  interviewRounds: ["phone-screen", "coding", "system-design", "behavioral", "hiring-manager"],
  hiringDifficulty: 9,
  expectedSkills: ["DSA", "System Design", "Problem Solving"],
  commonTopics: ["arrays", "graphs", "dynamic-programming", "distributed-systems"],
};

const CONSULTING_STYLE = {
  category: "consulting",
  interviewStyle: "case-technical-mix",
  dsaImportance: 6,
  systemDesignImportance: 5,
  behavioralFocus: 9,
  communicationFocus: 9,
  preferredTechnologies: ["Java", ".NET", "Cloud"],
  interviewRounds: ["aptitude", "technical", "hr", "client-round"],
  hiringDifficulty: 7,
  expectedSkills: ["Communication", "Aptitude", "Core CS"],
  commonTopics: ["oops", "sql", "projects", "behavioral"],
};

const getMetadata = (name: string) => {
  const consulting = ["TCS", "Infosys", "Wipro", "Accenture", "Cognizant", "Capgemini", "Deloitte"];
  const bigTech = ["Google", "Amazon", "Microsoft", "Meta", "Netflix", "Apple", "OpenAI"];
  if (consulting.includes(name)) return CONSULTING_STYLE;
  if (bigTech.includes(name)) return FAANG_STYLE;
  return { ...FAANG_STYLE, hiringDifficulty: 7, dsaImportance: 7 };
};

async function seed() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI required");

  await mongoose.connect(uri);

  for (const name of COMPANIES) {
    await Company.findOneAndUpdate(
      { slug: slugify(name) },
      {
        name,
        slug: slugify(name),
        description: `${name} technical interview preparation profile`,
        metadata: getMetadata(name),
        isActive: true,
      },
      { upsert: true, returnDocument: "after" }
    );
  }

  console.log(`Seeded ${COMPANIES.length} companies`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
