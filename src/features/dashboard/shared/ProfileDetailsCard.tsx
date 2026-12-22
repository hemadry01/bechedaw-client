"use client";

import * as React from "react";
import { Camera, UserRound } from "lucide-react";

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
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { fetchMyProfile, updateMyProfile } from "@/features/profile/client";
import type { Profile } from "@/features/profile/types";
import { authClient, useSession } from "@/lib/auth-client";
import { getRoleLabel } from "@/lib/user-role";
import { MAX_IMAGE_SIZE, uploadImage } from "@/lib/upload-image";

type FormValues = {
  name: string;
  image: string;
  phone: string;
  address: string;
  bio: string;
};

const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

function toFormValues(profile: Profile): FormValues {
  return {
    name: profile.name,
    image: profile.image ?? "",
    phone: profile.phone ?? "",
    address: profile.address ?? "",
    bio: profile.bio ?? "",
  };
}

function formatDate(value?: string): string | null {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : DATE_FORMAT.format(date);
}

/**
 * Editable profile card shared by the buyer, seller and admin dashboards.
 * Reads and saves through the app's users route, which scopes the request to
 * the signed-in account.
 */
function ProfileDetailsCard() {
  const { data: session } = useSession();
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [values, setValues] = React.useState<FormValues | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [nameError, setNameError] = React.useState<string | null>(null);
  const [savedMessage, setSavedMessage] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const applyProfile = React.useCallback((next: Profile) => {
    setProfile(next);
    setValues(toFormValues(next));
  }, []);

  const load = React.useCallback(async () => {
    const result = await fetchMyProfile();

    if (result.profile) applyProfile(result.profile);
    setLoadError(result.error ?? null);
  }, [applyProfile]);

  React.useEffect(() => {
    let active = true;

    fetchMyProfile().then((result) => {
      if (!active) return;
      if (result.profile) applyProfile(result.profile);
      setLoadError(result.error ?? null);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [applyProfile]);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => (current ? { ...current, [field]: value } : current));
    setSavedMessage(null);
  }

  async function handleRetry() {
    setIsLoading(true);
    await load();
    setIsLoading(false);
  }

  async function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setFormError(null);
    setSavedMessage(null);

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please choose an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setFormError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const url = await uploadImage(file);
      updateField("image", url);
    } catch {
      setFormError("Image upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!values || isSaving || isUploading) return;

    const name = values.name.trim();

    if (!name) {
      setNameError("Name is required.");
      return;
    }

    setNameError(null);
    setFormError(null);
    setSavedMessage(null);
    setIsSaving(true);

    const result = await updateMyProfile({
      name,
      image: values.image.trim(),
      phone: values.phone.trim(),
      address: values.address.trim(),
      bio: values.bio.trim(),
    });

    setIsSaving(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }

    if (result.profile) applyProfile(result.profile);
    setSavedMessage("Your profile has been updated.");

    // Refresh the session store so the navbar name and avatar update too.
    await authClient.getSession().catch(() => null);
  }

  const isDirty = React.useMemo(() => {
    if (!profile || !values) return false;

    const initial = toFormValues(profile);

    return (Object.keys(initial) as (keyof FormValues)[]).some(
      (field) => initial[field] !== values[field]
    );
  }, [profile, values]);

  const email = profile?.email || session?.user?.email || "";
  const memberSince = formatDate(profile?.createdAt);

  return (
    <Card className="rounded-[18px] py-5 ring-hairline">
      <CardHeader className="px-7 pb-3">
        <CardTitle className="text-lg font-bold text-workspace">
          Profile details
        </CardTitle>
        <CardDescription>
          This is the information shown on your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-7">
        {isLoading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Spinner className="size-6 text-teal" />
          </div>
        ) : !values ? (
          <div className="flex flex-col items-start gap-3">
            <Alert className="w-full border-slate-200 bg-slate-50 text-ink">
              <AlertTitle>Could not load your profile</AlertTitle>
              <AlertDescription className="text-ink/75">
                {loadError ?? "The profile service did not respond."}
              </AlertDescription>
            </Alert>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleRetry()}
            >
              Try again
            </Button>
          </div>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)} noValidate>
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar className="size-16 border border-slate-200 bg-brand-soft">
                  {values.image ? (
                    <AvatarImage src={values.image} alt="Profile picture" />
                  ) : null}
                  <AvatarFallback className="bg-brand-soft text-brand">
                    <UserRound className="size-7" aria-hidden="true" />
                  </AvatarFallback>
                </Avatar>

                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {isUploading ? (
                        <Spinner className="size-4" />
                      ) : (
                        <Camera className="size-4" aria-hidden="true" />
                      )}
                      Change photo
                    </Button>
                    {values.image ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isUploading}
                        onClick={() => updateField("image", "")}
                      >
                        Remove
                      </Button>
                    ) : null}
                  </div>
                  <p className="text-xs text-subtle">
                    JPG, PNG or GIF up to 5 MB.
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => void handleImageChange(event)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(nameError)}>
                  <FieldLabel htmlFor="profile-name">Name</FieldLabel>
                  <Input
                    id="profile-name"
                    value={values.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                    autoComplete="name"
                    aria-invalid={Boolean(nameError)}
                  />
                  {nameError ? <FieldError>{nameError}</FieldError> : null}
                </Field>

                <Field>
                  <FieldLabel htmlFor="profile-email">Email</FieldLabel>
                  <Input id="profile-email" value={email} disabled />
                  <FieldDescription>
                    Email is used to sign in and cannot be changed here.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="profile-phone">Phone</FieldLabel>
                  <Input
                    id="profile-phone"
                    value={values.phone}
                    onChange={(event) =>
                      updateField("phone", event.target.value)
                    }
                    autoComplete="tel"
                    placeholder="+880 1X XXX XXXXXX"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="profile-address">Address</FieldLabel>
                  <Input
                    id="profile-address"
                    value={values.address}
                    onChange={(event) =>
                      updateField("address", event.target.value)
                    }
                    autoComplete="street-address"
                    placeholder="City, area, street"
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="profile-bio">Bio</FieldLabel>
                  <Textarea
                    id="profile-bio"
                    value={values.bio}
                    onChange={(event) => updateField("bio", event.target.value)}
                    rows={4}
                    placeholder="A short introduction shown on your profile."
                  />
                </Field>
              </div>

              <dl className="flex flex-wrap gap-x-8 gap-y-3 rounded-xl bg-[#f5f6f8] px-4 py-3">
                <div>
                  <dt className="text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
                    Account type
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-ink">
                    {getRoleLabel(profile?.role ?? session?.user?.role)}
                  </dd>
                </div>
                {memberSince ? (
                  <div>
                    <dt className="text-[11px] font-bold tracking-[0.08em] text-subtle uppercase">
                      Member since
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-ink">
                      {memberSince}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {formError ? (
                <Alert
                  variant="destructive"
                  className="border-destructive/30 bg-destructive/5"
                >
                  <AlertTitle>Could not update your profile</AlertTitle>
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              ) : null}

              {savedMessage ? (
                <Alert className="border-teal/30 bg-teal-soft text-teal">
                  <AlertTitle>Profile updated</AlertTitle>
                  <AlertDescription className="text-teal/80">
                    {savedMessage}
                  </AlertDescription>
                </Alert>
              ) : null}

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving || !isDirty}
                  onClick={() => {
                    if (!profile) return;
                    setValues(toFormValues(profile));
                    setNameError(null);
                    setFormError(null);
                    setSavedMessage(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving || isUploading || !isDirty}
                  className="bg-teal text-white hover:bg-teal/90"
                >
                  {isSaving ? <Spinner className="size-4" /> : null}
                  Save changes
                </Button>
              </div>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export { ProfileDetailsCard };
