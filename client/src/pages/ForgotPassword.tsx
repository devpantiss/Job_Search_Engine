/**
 * ForgotPassword.tsx
 *
 * STUB — Email reset is not yet wired to an SMTP provider.
 * When a real email service is available:
 *   1. Wire `POST /api/auth/forgot-password` to send a tokenised link.
 *   2. Add `POST /api/auth/reset-password` to consume the token.
 *   3. Remove the stub notice below.
 *
 * The server endpoint already exists as a stub: returns 200 with a note.
 */
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "../services/api";
import { HardHat, Mail, ArrowLeft, Info } from "lucide-react";

const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type FormValues = z.infer<typeof schema>;

export const ForgotPassword: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    setApiError(null);
    try {
      await api.post("/auth/forgot-password", { email: data.email });
      setSubmitted(true);
    } catch (err: any) {
      setApiError(err?.response?.data?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link to="/" aria-label="Go to IndustriaLink home" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/20 text-primary">
              <HardHat className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-extrabold text-xl tracking-wider text-text-primary">
              Industria<span className="text-primary font-black">Link</span>
            </span>
          </Link>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-8 shadow-2xl">

          {/* Stub notice — remove when email is wired */}
          <div
            role="note"
            aria-label="Email not yet wired notice"
            className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-400/8 px-4 py-3"
          >
            <Info className="h-4 w-4 mt-0.5 shrink-0 text-amber-400" aria-hidden="true" />
            <p className="text-xs font-semibold text-amber-300 leading-relaxed">
              <strong>Email reset is not yet wired.</strong> Until an SMTP provider is configured,
              submit your email below — an admin will manually reset your account.
              Contact your site admin directly if urgent.
            </p>
          </div>

          {submitted ? (
            <div className="text-center py-4">
              <div className="flex justify-center mb-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 border border-primary/25">
                  <Mail className="h-7 w-7 text-primary" aria-hidden="true" />
                </span>
              </div>
              <h1 className="text-xl font-black text-text-primary">Request received</h1>
              <p className="mt-2 text-sm text-text-secondary">
                We've logged your reset request for{" "}
                <strong className="text-text-primary">{getValues("email")}</strong>.
                An admin will action it within 24 hours.
              </p>
              <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to login
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-black text-text-primary">Reset your password</h1>
              <p className="mt-2 text-sm text-text-secondary">
                Enter the email address linked to your account and we'll log a reset request.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="forgot-email" className="text-xs font-bold text-text-secondary">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted"
                    />
                    <input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      placeholder="your@email.com"
                      aria-describedby={errors.email ? "forgot-email-error" : undefined}
                      aria-invalid={!!errors.email}
                      className="h-11 w-full rounded-xl border border-border bg-elevated pl-11 pr-4 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary/60 focus:ring-1 focus:ring-primary/25 aria-[invalid=true]:border-danger/50"
                      {...register("email")}
                    />
                  </div>
                  {errors.email && (
                    <p id="forgot-email-error" role="alert" className="text-[11px] font-semibold text-danger">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {apiError && (
                  <p role="alert" className="text-[11px] font-semibold text-danger text-center">
                    {apiError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-xl bg-primary text-sm font-black text-white transition hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  {isSubmitting ? "Sending…" : "Submit reset request"}
                </button>
              </form>

              <div className="mt-5 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
