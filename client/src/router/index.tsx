import { createBrowserRouter, Navigate } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LandingPage } from "@/pages/LandingPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { PlaceholderPage } from "@/pages/PlaceholderPage";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { ForgotPasswordPage } from "@/features/auth/ForgotPasswordPage";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
    ],
  },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/dashboard", element: <DashboardPage /> },
      {
        path: "/companies",
        element: (
          <PlaceholderPage
            title="Company Explorer"
            description="Browse 30+ companies with hiring patterns and interview styles."
          />
        ),
      },
      {
        path: "/interview/setup",
        element: (
          <PlaceholderPage
            title="Interview Setup"
            description="Configure company, role, specialization, and difficulty."
          />
        ),
      },
      {
        path: "/resume",
        element: (
          <PlaceholderPage
            title="Resume Intelligence"
            description="Upload and analyze your resume with AI-powered ATS scoring."
          />
        ),
      },
      {
        path: "/analytics",
        element: (
          <PlaceholderPage
            title="Analytics"
            description="Track your interview performance and improvement trends."
          />
        ),
      },
      {
        path: "/profile",
        element: (
          <PlaceholderPage
            title="Profile"
            description="Manage your skills, experience, and target companies."
          />
        ),
      },
      {
        path: "/settings",
        element: (
          <PlaceholderPage
            title="Settings"
            description="Account preferences and security settings."
          />
        ),
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
