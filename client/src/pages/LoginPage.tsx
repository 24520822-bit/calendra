import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CalendarDays,
  ContactRound,
  UsersRound,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation } from "react-router-dom";
import { z } from "zod";

import Brand from "@/components/common/Brand";
import { ErrorState, LoadingState } from "@/components/common/DirectoryState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth.context";
import { nameSchema } from "@/schemas/contact.schema";
import { getApiErrorMessage } from "@/services/api";

const loginSchema = z.object({ name: nameSchema });
type LoginInput = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const auth = useAuth();
  const location = useLocation();
  const from: unknown = location.state?.from;
  const target =
    typeof from === "string" && from.startsWith("/") && !from.startsWith("//")
      ? from
      : "/calendar";
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { name: "" },
  });

  if (auth.user) return <Navigate to={target} replace />;

  async function submit({ name }: LoginInput) {
    setError(null);
    try {
      await auth.signIn(name);
    } catch (cause) {
      setError(
        getApiErrorMessage(
          cause,
          "Unable to sign in. Check your connection and try again.",
        ),
      );
    }
  }

  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <section className="flex flex-col px-6 py-7 sm:px-12 lg:px-16 lg:py-10">
        <Brand />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-14">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Sign in
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Enter your registered demo name to access Calendra.
          </p>
          {auth.restoring ? (
            <LoadingState label="Checking your session…" />
          ) : auth.restoreFailed ? (
            <div className="mt-6 rounded-xl border text-center">
              <ErrorState
                message="Your session could not be verified."
                retry={auth.retrySession}
              />
              <Button
                className="mb-4"
                type="button"
                variant="ghost"
                onClick={auth.signOut}
              >
                Use a different session
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(submit)}
              noValidate
              className="mt-7 space-y-5"
            >
              <div className="space-y-2">
                <Label htmlFor="login-name">Name</Label>
                <Input
                  id="login-name"
                  className="h-11 bg-white"
                  required
                  autoComplete="username"
                  placeholder="e.g. Admin"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "login-name-error" : undefined
                  }
                  {...register("name")}
                />
                {errors.name && (
                  <p
                    id="login-name-error"
                    role="alert"
                    className="text-sm text-rose-700"
                  >
                    {errors.name.message}
                  </p>
                )}
              </div>
              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
                >
                  {error}
                </p>
              )}
              <Button
                type="submit"
                className="h-11 w-full justify-between px-4"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Signing in…" : "Sign in"}{" "}
                <ArrowRight aria-hidden="true" />
              </Button>
              <p className="text-xs text-slate-600">
                Demo only. Use synthetic data.
              </p>
            </form>
          )}
        </div>
      </section>
      <aside
        className="hidden flex-col justify-center gap-8 bg-indigo-950 p-12 text-white lg:flex xl:p-20"
        aria-label="Workspace features"
      >
        <div className="grid size-14 place-items-center rounded-2xl bg-indigo-400/20">
          <CalendarDays className="size-7 text-indigo-200" aria-hidden="true" />
        </div>
        <h2 className="max-w-lg text-4xl font-semibold tracking-tight xl:text-5xl">
          Appointment management for your team
        </h2>
        <ul className="grid gap-3 border-t border-indigo-300/20 pt-6 text-sm text-indigo-100">
          <li className="flex items-center gap-3">
            <CalendarDays className="size-4" aria-hidden="true" /> Calendar and
            appointments
          </li>
          <li className="flex items-center gap-3">
            <ContactRound className="size-4" aria-hidden="true" /> Customer
            directory
          </li>
          <li className="flex items-center gap-3">
            <UsersRound className="size-4" aria-hidden="true" /> Staff directory
          </li>
        </ul>
      </aside>
    </main>
  );
}
