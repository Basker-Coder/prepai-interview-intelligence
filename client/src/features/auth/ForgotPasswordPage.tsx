import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { authApi } from "@/api/auth.api";
import { getErrorMessage } from "@/api/client";

const schema = z.object({ email: z.string().email() });

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setError("");
    try {
      await authApi.forgotPassword(data.email);
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <h1 className="text-xl font-bold">Reset password</h1>
        {sent ? (
          <p className="mt-4 text-sm text-zinc-400">
            If an account exists, you will receive a reset link shortly.
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {error && <p className="text-sm text-danger-500">{error}</p>}
            <Input label="Email" type="email" {...register("email")} />
            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Send reset link
            </Button>
          </form>
        )}
        <Link to="/login" className="mt-4 inline-block text-sm text-accent-400">
          Back to sign in
        </Link>
      </Card>
    </div>
  );
}
