"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Info,
  ShoppingBag,
  Store,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { isEmailRegistered, normalizeEmail } from "@/lib/client-auth";
import { cn } from "@/lib/utils";
import { getSafeRedirect } from "@/lib/redirect";
import { authClient } from "@/lib/auth-client";
import { submitSellerApplication } from "@/features/seller-application/client";
import { SellerApplicationFields } from "@/features/seller-application/components/SellerApplicationFields";
import {
  EMPTY_SELLER_APPLICATION,
  validateSellerApplication,
  validateSellerApplicationField,
} from "@/features/seller-application/validation";
import type {
  SellerApplicationFieldErrors,
  SellerApplicationFieldName,
  SellerApplicationValues,
} from "@/features/seller-application/types";
import { useRouter, useSearchParams } from "next/navigation";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ROLE_OPTIONS = [
  {
    value: "BUY",
    title: "Buy",
    description: "I want to buy items",
    icon: ShoppingBag,
  },
  {
    value: "SELL",
    title: "Sell",
    description: "I want to sell items (needs admin approval)",
    icon: Store,
  },
] as const;

type Role = (typeof ROLE_OPTIONS)[number]["value"];

type FieldName =
  | "name"
  | "email"
  | "password"
  | "confirmPassword"
  | "profileImage"
  | "role";
type FormErrors = Partial<Record<FieldName, string>> &
  SellerApplicationFieldErrors;

type FormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: Role | null;
  profileImage: string | null;
};

function validateField(field: FieldName, values: FormValues): string | undefined {
  switch (field) {
    case "name": {
      const name = values.name.trim();
      if (!name) return "Name is required.";
      if (name.length < 2) return "Name must be at least 2 characters.";
      return undefined;
    }
    case "email": {
      const email = values.email.trim();
      if (!email) return "Email is required.";
      if (!EMAIL_PATTERN.test(email)) {
        return "Please enter a valid email address.";
      }
      if (isEmailRegistered(email)) {
        return "This email address is already registered.";
      }
      return undefined;
    }
    case "password": {
      if (!values.password) return "Password is required.";

      const missing: string[] = [];
      if (values.password.length < 6) missing.push("at least 6 characters");
      if (!/[A-Z]/.test(values.password)) missing.push("one uppercase letter");
      if (!/[a-z]/.test(values.password)) missing.push("one lowercase letter");

      if (missing.length > 0) {
        return `Password must include ${missing.join(", ")}.`;
      }
      return undefined;
    }
    case "confirmPassword": {
      if (!values.confirmPassword) return "Please confirm your password.";
      if (values.confirmPassword !== values.password) {
        return "Passwords do not match.";
      }
      return undefined;
    }
    case "profileImage": {
      if (!values.profileImage) return "Profile image is required.";
      return undefined;
    }
    case "role": {
      if (!values.role) return "Please select a role.";
      return undefined;
    }
  }
}

function validateForm(values: FormValues): Partial<Record<FieldName, string>> {
  const fields: FieldName[] = [
    "name",
    "email",
    "password",
    "confirmPassword",
    "profileImage",
    "role",
  ];
  const errors: Partial<Record<FieldName, string>> = {};

  for (const field of fields) {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  }

  return errors;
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

const SignupPage = () => {
    const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));
  const signInHref =
    redirectTo === "/"
      ? "/sign-in"
      : `/sign-in?redirect=${encodeURIComponent(redirectTo)}`;
  const formRef = React.useRef<HTMLFormElement>(null);
  const previewUrlRef = React.useRef<string | null>(null);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [role, setRole] = React.useState<Role | null>(null);
  const [profileImage, setProfileImage] = React.useState<string | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [sellerValues, setSellerValues] =
    React.useState<SellerApplicationValues>(EMPTY_SELLER_APPLICATION);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null
  );
  const [noticeMessage, setNoticeMessage] = React.useState<string | null>(
    null
  );

  React.useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function getValues(): FormValues {
    return { name, email, password, confirmPassword, role, profileImage };
  }

  function clearFieldError(field: FieldName | SellerApplicationFieldName) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleBlur(field: FieldName) {
    const message = validateField(field, getValues());
    setErrors((prev) => ({ ...prev, [field]: message }));
  }

  function handleSellerBlur(field: SellerApplicationFieldName) {
    const message = validateSellerApplicationField(field, sellerValues);
    setErrors((prev) => ({ ...prev, [field]: message }));
  }

  function clearSellerErrors() {
    setErrors((prev) => {
      const next = { ...prev };
      (["shopName", "phone", "address", "description"] as const).forEach(
        (field) => delete next[field]
      );
      return next;
    });
  }

  function clearPreviewUrl() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    setSuccessMessage(null);
    setProfileImage(null);
    clearPreviewUrl();

    if (!file) {
      setImagePreview(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setImagePreview(null);
      setErrors((prev) => ({
        ...prev,
        profileImage: "Profile image must be an image file.",
      }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImagePreview(null);
      setErrors((prev) => ({
        ...prev,
        profileImage: "Profile image must be 5 MB or smaller.",
      }));
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setImagePreview(previewUrl);
    clearFieldError("profileImage");

    try {
      const uploadFromData = new FormData();
      uploadFromData.append("image", file);

      const imageAPI = `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`;
      const response = await fetch(imageAPI, {
        method: "POST",
        body: uploadFromData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Image upload failed.");
      }
      const imageUrl = result.data.url;

      setSuccessMessage("Image uploaded successfully!");
      setProfileImage(imageUrl);
      clearFieldError("profileImage");
    } catch (error) {
      console.error("Upload error:", error);
      setSuccessMessage(null);
      setProfileImage(null);
      setErrors((prev) => ({
        ...prev,
        profileImage: "Image upload failed. Please try again.",
      }));
    }

    
  }

  function handleGoogleSignUp() {
    setSuccessMessage(null);
    setErrors({});
    setNoticeMessage(
      "Google sign-up is not connected yet. Please create an account with the email form below."
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors: FormErrors = {
      ...validateForm(getValues()),
      ...(role === "SELL" ? validateSellerApplication(sellerValues) : {}),
    };
    setErrors(validationErrors);
    setSuccessMessage(null);
    setNoticeMessage(null);

    if (Object.keys(validationErrors).length > 0) {
      const firstInvalidField = (
        [
          "name",
          "email",
          "password",
          "confirmPassword",
          "profileImage",
          "role",
          ...(role === "SELL"
            ? (["shopName", "phone", "address", "description"] as const)
            : []),
        ] as const
      ).find((field) => validationErrors[field]);

      if (firstInvalidField) {
        const element =
          firstInvalidField === "role"
            ? document.querySelector<HTMLElement>(
                '[data-slot="radio-group-item"]'
              )
            : document.getElementById(firstInvalidField);
        element?.focus();
      }
      return;
    }

    if (!role) return;

    const normalizedEmail = normalizeEmail(email);

    try {
      // Seller applicants start as buyers; an admin promotes them after
      // reviewing the application.
      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: normalizedEmail,
        password,
        image: profileImage ?? undefined,
        role: "BUY",
      });

      if (error) {
        throw new Error(error.message || "Account creation failed.");
      }

      if (data && role === "SELL") {
        const { error: applicationError } = await submitSellerApplication(
          sellerValues
        );

        if (applicationError) {
          setNoticeMessage(
            `Your account was created, but the seller application could not be submitted. ${applicationError}`
          );
          router.push("/dashboard/become-seller");
          return;
        }

        router.push("/dashboard/buyer");
      } else if (data) {
        router.push(redirectTo);
      }
    } catch {
      setNoticeMessage(
        "We could not create your account right now. Please try again."
      );
      return;
    }

    setSuccessMessage(
      `Account created successfully for ${normalizedEmail} as a ${
        role === "BUY" ? "Buyer" : "Seller applicant"
      }.`
    );

    formRef.current?.reset();
    clearPreviewUrl();
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setRole(null);
    setProfileImage(null);
    setImagePreview(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setSellerValues(EMPTY_SELLER_APPLICATION);
    setErrors({});
  }

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-[radial-gradient(circle_at_top,_var(--brand-soft),_transparent_55%)] px-4 py-10 sm:py-14">
      <div className="w-full max-w-xl">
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
              Create your account
            </CardTitle>
            <CardDescription>
              Join the marketplace to start buying and selling with your
              community.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 sm:px-8">
            {successMessage && (
              <Alert className="mb-5 border-brand/30 bg-brand-soft text-ink">
                <CheckCircle2 className="text-brand" aria-hidden="true" />
                <AlertTitle>Registration successful</AlertTitle>
                <AlertDescription className="text-ink/75">
                  {successMessage}
                </AlertDescription>
              </Alert>
            )}

            {noticeMessage && (
              <Alert className="mb-5 border-slate-200 bg-slate-50 text-ink">
                <Info className="text-brand" aria-hidden="true" />
                <AlertTitle>Sign-up notice</AlertTitle>
                <AlertDescription className="text-ink/75">
                  {noticeMessage}
                </AlertDescription>
              </Alert>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleSignUp}
              className="h-10 w-full rounded-lg border-slate-300 bg-white text-sm font-semibold text-ink shadow-none hover:border-slate-400 hover:bg-slate-50"
            >
              <GoogleIcon className="size-[18px]" />
              Sign up with Google
            </Button>

            <div
              className="my-5 flex items-center gap-3"
              role="separator"
              aria-label="Or sign up with email"
            >
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Or sign up with email
              </span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
            >
              <FieldGroup className="gap-4">
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="name">
                    Name <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      clearFieldError("name");
                      setSuccessMessage(null);
                    }}
                    onBlur={() => handleBlur("name")}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    required
                    className="h-10 rounded-lg bg-white px-3.5"
                  />
                  <FieldError
                    id="name-error"
                    errors={
                      errors.name ? [{ message: errors.name }] : undefined
                    }
                  />
                </Field>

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

                <Field data-invalid={Boolean(errors.profileImage)}>
                  <FieldLabel htmlFor="profileImage">
                    Profile Image <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <div className="flex items-center gap-4">
                    <Avatar className="size-16 shrink-0 ring-1 ring-slate-200 after:hidden">
                      {imagePreview && (
                        <AvatarImage
                          src={imagePreview}
                          alt="Profile image preview"
                        />
                      )}
                      <AvatarFallback className="bg-brand-soft text-brand">
                        <ImagePlus className="size-6" aria-hidden="true" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <Input
                        id="profileImage"
                        name="profileImage"
                        type="file"
                        accept="image/png,image/jpeg,image/gif,image/webp"
                        onChange={handleImageChange}
                        aria-invalid={Boolean(errors.profileImage)}
                        aria-describedby={
                          errors.profileImage
                            ? "profileImage-error profileImage-hint"
                            : "profileImage-hint"
                        }
                        required
                        className="h-10 cursor-pointer rounded-lg bg-white px-2 py-1.5 text-sm file:mr-2 file:cursor-pointer file:rounded-md file:bg-brand-soft file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-brand"
                      />
                      <p
                        id="profileImage-hint"
                        className="mt-1.5 text-xs text-muted-foreground"
                      >
                        PNG, JPG, GIF, or WebP up to 5 MB.
                      </p>
                    </div>
                  </div>
                  <FieldError
                    id="profileImage-error"
                    errors={
                      errors.profileImage
                        ? [{ message: errors.profileImage }]
                        : undefined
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
                      autoComplete="new-password"
                      placeholder="Create a strong password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        clearFieldError("password");
                        clearFieldError("confirmPassword");
                        setSuccessMessage(null);
                      }}
                      onBlur={() => handleBlur("password")}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password
                          ? "password-error password-hint"
                          : "password-hint"
                      }
                      required
                      minLength={6}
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
                  <FieldDescription id="password-hint">
                    At least 6 characters with one uppercase and one lowercase
                    letter.
                  </FieldDescription>
                  <FieldError
                    id="password-error"
                    errors={
                      errors.password
                        ? [{ message: errors.password }]
                        : undefined
                    }
                  />
                </Field>

                <Field data-invalid={Boolean(errors.confirmPassword)}>
                  <FieldLabel htmlFor="confirmPassword">
                    Confirm Password <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        clearFieldError("confirmPassword");
                        setSuccessMessage(null);
                      }}
                      onBlur={() => handleBlur("confirmPassword")}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={
                        errors.confirmPassword
                          ? "confirmPassword-error"
                          : undefined
                      }
                      required
                      minLength={6}
                      className="h-10 rounded-lg bg-white pr-11 pl-3.5"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() =>
                        setShowConfirmPassword((visible) => !visible)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute top-1/2 right-1.5 -translate-y-1/2 text-slate-500 hover:bg-slate-100 hover:text-ink"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                  <FieldError
                    id="confirmPassword-error"
                    errors={
                      errors.confirmPassword
                        ? [{ message: errors.confirmPassword }]
                        : undefined
                    }
                  />
                </Field>

                <Field data-invalid={Boolean(errors.role)}>
                  <FieldLabel id="role-label">
                    Role <span aria-hidden="true">*</span>
                  </FieldLabel>
                  <RadioGroup
                    name="role"
                    value={role}
                    onValueChange={(value) => {
                      setRole(value as Role);
                      clearFieldError("role");
                      if (value !== "SELL") clearSellerErrors();
                      setSuccessMessage(null);
                    }}
                    required
                    aria-labelledby="role-label"
                    aria-invalid={Boolean(errors.role)}
                    aria-describedby={errors.role ? "role-error" : undefined}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                  >
                    {ROLE_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const selected = role === option.value;

                      return (
                        <label
                          key={option.value}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors focus-within:ring-3 focus-within:ring-brand/25",
                            selected
                              ? "border-brand bg-brand-soft"
                              : "border-slate-200 bg-white hover:border-brand/40 hover:bg-brand-soft/50",
                          )}
                        >
                          <RadioGroupItem
                            value={option.value}
                            className="mt-0.5"
                          />
                          <span className="flex min-w-0 flex-1 items-start gap-2.5">
                            <Icon
                              className={cn(
                                "mt-0.5 size-5 shrink-0",
                                selected ? "text-brand" : "text-slate-400",
                              )}
                              aria-hidden="true"
                            />
                            <span className="flex flex-col gap-0.5">
                              <span className="text-sm font-semibold text-ink">
                                {option.title}
                              </span>
                              <span className="text-xs leading-snug text-muted-foreground">
                                {option.description}
                              </span>
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </RadioGroup>
                  <FieldError
                    id="role-error"
                    errors={
                      errors.role ? [{ message: errors.role }] : undefined
                    }
                  />
                </Field>

                {role === "SELL" && (
                  <SellerApplicationFields
                    values={sellerValues}
                    errors={errors}
                    onChange={(field, value) => {
                      setSellerValues((current) => ({
                        ...current,
                        [field]: value,
                      }));
                      clearFieldError(field);
                      setSuccessMessage(null);
                    }}
                    onBlur={handleSellerBlur}
                  />
                )}
              </FieldGroup>

              <Button
                type="submit"
                className="h-10 w-full rounded-lg bg-brand text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
              >
                Create account
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href={signInHref}
                className="font-semibold text-brand underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-brand/25 focus-visible:outline-none"
              >
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default function SignupPageWithSearchParams() {
  return (
    <React.Suspense fallback={null}>
      <SignupPage />
    </React.Suspense>
  );
}
