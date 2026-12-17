"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Info } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  type AuthUser,
  findUserByEmail,
  normalizeEmail,
  saveUser,
  setSession,
  verifyCredentialUser,
} from "@/lib/client-auth";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type FieldName = "email" | "password";
type FieldErrors = Partial<Record<FieldName, string>>;

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

type GoogleTokenClient = {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
};

type GoogleIdentity = {
  accounts: {
    oauth2: {
      initTokenClient: (config: {
        client_id: string;
        scope: string;
        callback: (response: GoogleTokenResponse) => void;
        error_callback?: (error: { type?: string; message?: string }) => void;
      }) => GoogleTokenClient;
    };
  };
};

type GoogleProfile = {
  sub?: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
  picture?: string;
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

let googleScriptPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("Google sign-in is only available in the browser.")
    );
  }

  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google?.accounts?.oauth2) {
        resolve();
      } else {
        googleScriptPromise = null;
        reject(new Error("Google Sign-In failed to initialize."));
      }
    };

    script.onerror = () => {
      googleScriptPromise = null;
      reject(
        new Error(
          "Could not load Google Sign-In. Check your connection and try again."
        )
      );
    };

    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.24 1.06-3.72 1.06-2.86 0-5.29-1.93-6.15-4.53H2.18v2.84A10.99 10.99 0 0 0 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.85 14.11A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.35-2.11V7.05H2.18A10.99 10.99 0 0 0 1 12c0 1.78.43 3.45 1.18 4.95l3.67-2.84Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A10.99 10.99 0 0 0 2.18 7.05l3.67 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
        fill="#EA4335"
      />
    </svg>
  );
}

const SigninPage = () => {
  const router = useRouter();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [noticeMessage, setNoticeMessage] = React.useState<string | null>(
    null
  );
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);

  function validateField(field: FieldName): string | undefined {
    if (field === "email") {
      const trimmedEmail = email.trim();
      if (!trimmedEmail) return "Email is required.";
      if (!EMAIL_PATTERN.test(trimmedEmail)) {
        return "Please enter a valid email address.";
      }
      return undefined;
    }

    if (!password) return "Password is required.";
    return undefined;
  }

  function clearFieldError(field: FieldName) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleBlur(field: FieldName) {
    setErrors((prev) => ({ ...prev, [field]: validateField(field) }));
  }

  function completeSignIn(user: AuthUser, provider: "credentials" | "google") {
    setSession({
      userId: user.id,
      email: user.email,
      provider,
      signedInAt: new Date().toISOString(),
    });
    setSuccessMessage(`Signed in as ${user.email}. Redirecting...`);
    router.push("/");
    router.refresh();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setNoticeMessage(null);
    setSuccessMessage(null);

    const validationErrors: FieldErrors = {
      email: validateField("email"),
      password: validateField("password"),
    };
    setErrors(validationErrors);

    if (validationErrors.email || validationErrors.password) {
      document
        .getElementById(validationErrors.email ? "email" : "password")
        ?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      const existingUser = findUserByEmail(email);

      if (!existingUser) {
        setErrors({ email: "No account found with this email address." });
        return;
      }

      if (!existingUser.passwordHash) {
        setNoticeMessage(
          "This account uses Google sign-in. Choose “Sign in with Google” to continue."
        );
        return;
      }

      const verifiedUser = await verifyCredentialUser(email, password);

      if (!verifiedUser) {
        setErrors({ password: "Incorrect password. Please try again." });
        return;
      }

      completeSignIn(verifiedUser, "credentials");
    } catch {
      setNoticeMessage("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleTokenResponse(response: GoogleTokenResponse) {
    try {
      if (response.error || !response.access_token) {
        throw new Error(
          response.error_description ||
            "Google sign-in was cancelled. Please try again."
        );
      }

      const profileResponse = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        {
          headers: {
            Authorization: `Bearer ${response.access_token}`,
          },
        }
      );

      if (!profileResponse.ok) {
        throw new Error(
          "Could not load your Google profile. Please try again."
        );
      }

      const profile = (await profileResponse.json()) as GoogleProfile;

      if (!profile.email || profile.email_verified === false) {
        throw new Error("Your Google account email could not be verified.");
      }

      const normalizedEmail = normalizeEmail(profile.email);
      const existingUser = findUserByEmail(normalizedEmail);
      let user: AuthUser;

      if (existingUser) {
        user = {
          ...existingUser,
          name:
            existingUser.name ||
            profile.name?.trim() ||
            normalizedEmail.split("@")[0],
          avatarUrl: existingUser.avatarUrl ?? profile.picture,
        };
        saveUser(user);
      } else {
        user = {
          id: profile.sub || `google-${Date.now()}`,
          name: profile.name?.trim() || normalizedEmail.split("@")[0],
          email: normalizedEmail,
          role: "BUY",
          provider: "google",
          avatarUrl: profile.picture,
          createdAt: new Date().toISOString(),
        };
        saveUser(user);
      }

      completeSignIn(user, "google");
    } catch (error) {
      setNoticeMessage(
        error instanceof Error
          ? error.message
          : "Google sign-in failed. Please try again."
      );
    } finally {
      setIsGoogleLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrors({});
    setNoticeMessage(null);
    setSuccessMessage(null);

    if (!GOOGLE_CLIENT_ID) {
      setNoticeMessage(
        "Google sign-in is not configured. Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to .env.local and restart the server."
      );
      return;
    }

    setIsGoogleLoading(true);

    try {
      await loadGoogleIdentityScript();

      const oauth2 = window.google?.accounts?.oauth2;
      if (!oauth2) {
        throw new Error("Google Sign-In is unavailable right now.");
      }

      const tokenClient = oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        callback: (response) => {
          void handleGoogleTokenResponse(response);
        },
        error_callback: (error) => {
          setIsGoogleLoading(false);
          if (error.type === "popup_closed") return;
          setNoticeMessage(
            error.message ||
              "Google sign-in was cancelled. Please try again."
          );
        },
      });

      tokenClient.requestAccessToken({ prompt: "select_account" });
    } catch (error) {
      setIsGoogleLoading(false);
      setNoticeMessage(
        error instanceof Error
          ? error.message
          : "Google sign-in could not be started."
      );
    }
  }

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-[radial-gradient(circle_at_top,_var(--brand-soft),_transparent_55%)] px-4 py-10 sm:py-14">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25 focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to home
        </Link>

        <Card className="rounded-2xl ring-slate-200/80 shadow-[0_18px_50px_-24px_rgba(15,28,45,0.25)]">
          <CardHeader className="px-6 pt-2 sm:px-8">
            <p className="text-sm font-bold tracking-[-0.02em] text-brand">
              Bechedaw<span className="text-ink">.com</span>
            </p>
            <CardTitle className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink">
              Welcome back
            </CardTitle>
            <CardDescription>
              Sign in with your registered email and password to continue.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 sm:px-8">
            {successMessage && (
              <Alert className="mb-5 border-brand/30 bg-brand-soft text-ink">
                <CheckCircle2 className="text-brand" aria-hidden="true" />
                <AlertTitle>Signed in</AlertTitle>
                <AlertDescription className="text-ink/75">
                  {successMessage}
                </AlertDescription>
              </Alert>
            )}

            {noticeMessage && (
              <Alert className="mb-5 border-slate-200 bg-slate-50 text-ink">
                <Info className="text-brand" aria-hidden="true" />
                <AlertTitle>Sign in notice</AlertTitle>
                <AlertDescription className="text-ink/75">
                  {noticeMessage}
                </AlertDescription>
              </Alert>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => void handleGoogleSignIn()}
              disabled={isGoogleLoading || isSubmitting}
              className="h-10 w-full rounded-lg border-slate-300 bg-white text-sm font-semibold text-ink shadow-none hover:border-slate-400 hover:bg-slate-50"
            >
              {isGoogleLoading ? (
                <Spinner className="size-[18px]" />
              ) : (
                <GoogleIcon className="size-[18px]" />
              )}
              {isGoogleLoading ? "Connecting to Google..." : "Sign in with Google"}
            </Button>

            <div
              className="my-5 flex items-center gap-3"
              role="separator"
              aria-label="Or sign in with email"
            >
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Or sign in with email
              </span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <form
              onSubmit={(event) => void handleSubmit(event)}
              noValidate
              className="space-y-5"
            >
              <FieldGroup className="gap-4">
                <Field data-invalid={Boolean(errors.email)}>
                  <FieldLabel htmlFor="email">
                    Email <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      clearFieldError("email");
                      setNoticeMessage(null);
                      setSuccessMessage(null);
                    }}
                    onBlur={() => handleBlur("email")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    required
                    className="h-10 rounded-lg bg-white px-3.5"
                  />
                  <FieldError
                    id="email-error"
                    errors={
                      errors.email ? [{ message: errors.email }] : undefined
                    }
                  />
                </Field>

                <Field data-invalid={Boolean(errors.password)}>
                  <FieldLabel htmlFor="password">
                    Password <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        clearFieldError("password");
                        setNoticeMessage(null);
                        setSuccessMessage(null);
                      }}
                      onBlur={() => handleBlur("password")}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password ? "password-error" : undefined
                      }
                      required
                      className="h-10 rounded-lg bg-white pr-11 pl-3.5"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute top-1/2 right-1.5 -translate-y-1/2 text-slate-500 hover:bg-slate-100 hover:text-ink"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                  <FieldError
                    id="password-error"
                    errors={
                      errors.password
                        ? [{ message: errors.password }]
                        : undefined
                    }
                  />
                </Field>
              </FieldGroup>

              <Button
                type="submit"
                disabled={isSubmitting || isGoogleLoading}
                className={cn(
                  "h-10 w-full rounded-lg bg-brand text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
                )}
              >
                {isSubmitting && <Spinner className="size-4" />}
                {isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/sign-up"
                className="font-semibold text-brand underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-brand/25 focus-visible:outline-none"
              >
                Create one
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default SigninPage;
