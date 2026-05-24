export const PREP_QUESTION_BANK: Record<string, string[]> = {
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
    "Explain event delegation in JavaScript.",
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
    "Explain the MVC architecture pattern.",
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
    "What are WebSockets and when would you use them?",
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
    "Explain how a Random Forest works.",
  ],
  Default: [
    "Tell me about yourself and your experience.",
    "What are your greatest strengths?",
    "What is your biggest weakness and how are you working on it?",
    "Where do you see yourself in 5 years?",
    "Why do you want to work in this role?",
    "Describe a challenging project and how you overcame obstacles.",
    "How do you prioritize tasks under pressure?",
    "Tell me about a time you worked effectively in a team.",
    "How do you keep your technical skills up to date?",
    "Do you have any questions for us?",
  ],
};

export const pickQuestionsForRole = (role: string, count = 5): string[] => {
  const pool = PREP_QUESTION_BANK[role] ?? PREP_QUESTION_BANK.Default;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, pool.length));
};
