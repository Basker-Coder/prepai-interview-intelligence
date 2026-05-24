export type UserRole = "candidate" | "recruiter" | "admin";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  profileImage?: string;
  isEmailVerified: boolean;
  specialization?: string;
  experienceLevel?: string;
  skills?: string[];
  createdAt?: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  data: {
    user: User;
    accessToken: string;
  };
}

export interface ApiError {
  status: string;
  message: string;
}
