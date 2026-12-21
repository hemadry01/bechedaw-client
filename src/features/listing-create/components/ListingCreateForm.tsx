"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ImageIcon,
  Info,
  MapPin,
  Package,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  LISTING_CONDITION_OPTIONS,
  LISTING_DESCRIPTION_MAX,
  LISTING_LOCATION_SUGGESTIONS,
  LISTING_SELLER_OPTIONS,
  LISTING_TITLE_MAX,
  type ListingOption,
} from "../data";
import type {
  ListingCondition,
  ListingCreateRole,
  ListingDraft,
  ListingFieldErrors,
  ListingFieldName,
  ListingImageDraft,
} from "../types";
import {
  EMPTY_LISTING_DRAFT,
  validateListing,
  validateListingField,
} from "../validation";
import { ListingImageUpload } from "./ListingImageUpload";
import { ListingPreviewAside } from "./ListingPreviewAside";

const CARD_CLASS =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,28,45,0.04)]";
const CONTROL_CLASS = "h-11 rounded-lg bg-white px-3.5 text-sm";

/** Order used to focus the first invalid control on submit. */
const FIELD_ORDER: ListingFieldName[] = [
  "images",
  "title",
  "price",
  "category",
  "condition",
  "description",
  "location",
];

function focusField(field: ListingFieldName) {
  const id =
    field === "images"
      ? "listing-image-dropzone"
      : field === "condition"
        ? "listing-condition-new"
        : `listing-${field}`;
  document.getElementById(id)?.focus();
}

function SectionCard({
  step,
  title,
  description,
  icon: Icon,
  children,
}: {
  step: number;
  title: string;
  description: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  const headingId = `listing-section-${step}`;

  return (
    <section aria-labelledby={headingId} className={CARD_CLASS}>
      <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2
            id={headingId}
            className="text-base font-bold tracking-[-0.01em] text-ink"
          >
            {title}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="ml-auto hidden text-xs font-bold tracking-[0.12em] text-slate-300 sm:block"
        >
          {String(step).padStart(2, "0")}
        </span>
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

function ListingCreateForm({
  role,
  categories,
  className,
}: {
  role: ListingCreateRole;
  /** Active categories from the marketplace API. */
  categories: ListingOption[];
  className?: string;
}) {
  const [values, setValues] =
    React.useState<ListingDraft>(EMPTY_LISTING_DRAFT);
  const [images, setImages] = React.useState<ListingImageDraft[]>([]);
  const [errors, setErrors] = React.useState<ListingFieldErrors>({});
  const [notice, setNotice] = React.useState<"invalid" | "validated" | null>(
    null
  );

  function handleChange<K extends keyof ListingDraft>(
    field: K,
    value: ListingDraft[K]
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setNotice(null);
  }

  function handleBlur(field: keyof ListingDraft) {
    const message = validateListingField(field, values);
    setErrors((current) => {
      const next = { ...current };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  function handleImagesChange(next: ListingImageDraft[]) {
    setImages(next);
    setNotice(null);
    if (next.length) {
      setErrors((current) => {
        if (!current.images) return current;
        const nextErrors = { ...current };
        delete nextErrors.images;
        return nextErrors;
      });
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateListing({ ...values, images });
    setErrors(validationErrors);

    const firstInvalid = FIELD_ORDER.find((field) => validationErrors[field]);
    if (firstInvalid) {
      setNotice("invalid");
      focusField(firstInvalid);
      return;
    }

    // Phase 1 has no backend: the form is validated but nothing is saved.
    setNotice("validated");
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn(
        "mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start xl:grid-cols-[minmax(0,1fr)_360px]",
        className
      )}
    >
      <div className="flex min-w-0 flex-col gap-5">
        <SectionCard
          step={1}
          title="Listing details"
          description="Give buyers the essentials: what it is and why they should want it."
          icon={Package}
        >
          <FieldGroup className="gap-5">
            <Field data-invalid={Boolean(errors.title)}>
              <div className="flex items-center justify-between gap-3">
                <FieldLabel
                  htmlFor="listing-title"
                  className="text-sm font-semibold text-ink"
                >
                  Listing title{" "}
                  <span aria-hidden="true" className="text-brand">
                    *
                  </span>
                </FieldLabel>
                <span className="text-xs tabular-nums text-slate-400">
                  {values.title.length}/{LISTING_TITLE_MAX}
                </span>
              </div>
              <Input
                id="listing-title"
                name="title"
                type="text"
                autoComplete="off"
                placeholder="e.g. iPhone 13 Pro, 128 GB - great condition"
                value={values.title}
                onChange={(event) =>
                  handleChange("title", event.target.value)
                }
                onBlur={() => handleBlur("title")}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={
                  errors.title ? "listing-title-error" : "listing-title-hint"
                }
                maxLength={LISTING_TITLE_MAX}
                className={CONTROL_CLASS}
              />
              {errors.title ? (
                <FieldError
                  id="listing-title-error"
                  errors={[{ message: errors.title }]}
                />
              ) : (
                <FieldDescription id="listing-title-hint">
                  Keep it specific: brand, model and condition work well.
                </FieldDescription>
              )}
            </Field>

            <Field data-invalid={Boolean(errors.description)}>
              <div className="flex items-center justify-between gap-3">
                <FieldLabel
                  htmlFor="listing-description"
                  className="text-sm font-semibold text-ink"
                >
                  Description{" "}
                  <span aria-hidden="true" className="text-brand">
                    *
                  </span>
                </FieldLabel>
                <span className="text-xs tabular-nums text-slate-400">
                  {values.description.length}/{LISTING_DESCRIPTION_MAX}
                </span>
              </div>
              <Textarea
                id="listing-description"
                name="description"
                placeholder="Describe the item, its age, included accessories, and any flaws."
                value={values.description}
                onChange={(event) =>
                  handleChange("description", event.target.value)
                }
                onBlur={() => handleBlur("description")}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description
                    ? "listing-description-error"
                    : "listing-description-hint"
                }
                maxLength={LISTING_DESCRIPTION_MAX}
                rows={6}
                className="min-h-[140px] rounded-lg bg-white px-3.5 py-3 text-sm"
              />
              {errors.description ? (
                <FieldError
                  id="listing-description-error"
                  errors={[{ message: errors.description }]}
                />
              ) : (
                <FieldDescription id="listing-description-hint">
                  Be honest about wear and tear - it builds buyer trust.
                </FieldDescription>
              )}
            </Field>

            {role === "ADMIN" ? (
              <Field>
                <FieldLabel
                  htmlFor="listing-seller"
                  className="text-sm font-semibold text-ink"
                >
                  Seller account
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold tracking-wide text-brand uppercase">
                    Admin only
                  </span>
                </FieldLabel>
                <Select
                  name="sellerId"
                  items={LISTING_SELLER_OPTIONS}
                  value={values.sellerId || null}
                  onValueChange={(value) =>
                    handleChange("sellerId", value ?? "")
                  }
                >
                  <SelectTrigger
                    id="listing-seller"
                    className="h-11 w-full rounded-lg border-slate-200 bg-white px-3.5 text-sm text-ink"
                  >
                    <SelectValue placeholder="Create on behalf of a seller" />
                  </SelectTrigger>
                  <SelectContent>
                    {LISTING_SELLER_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Admins can create a listing for any seller account.
                </FieldDescription>
              </Field>
            ) : null}
          </FieldGroup>
        </SectionCard>

        <SectionCard
          step={2}
          title="Pricing & category"
          description="Help the right buyers find it and know exactly what it costs."
          icon={Wallet}
        >
          <FieldGroup className="gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.price)}>
                <FieldLabel
                  htmlFor="listing-price"
                  className="text-sm font-semibold text-ink"
                >
                  Price{" "}
                  <span aria-hidden="true" className="text-brand">
                    *
                  </span>
                </FieldLabel>
                <InputGroup className="h-11 rounded-lg bg-white">
                  <InputGroupAddon align="inline-start" className="pl-3.5">
                    <InputGroupText className="text-sm font-semibold text-ink">
                      ৳
                    </InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="listing-price"
                    name="price"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    placeholder="0.00"
                    value={values.price}
                    onChange={(event) =>
                      handleChange("price", event.target.value)
                    }
                    onBlur={() => handleBlur("price")}
                    aria-invalid={Boolean(errors.price)}
                    aria-describedby={
                      errors.price
                        ? "listing-price-error"
                        : "listing-price-hint"
                    }
                    className="h-11 text-sm [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <InputGroupAddon align="inline-end" className="pr-3.5">
                    <InputGroupText className="text-[11px] font-semibold tracking-wide text-slate-400">
                      BDT
                    </InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                {errors.price ? (
                  <FieldError
                    id="listing-price-error"
                    errors={[{ message: errors.price }]}
                  />
                ) : (
                  <FieldDescription id="listing-price-hint">
                    You can always edit the price later.
                  </FieldDescription>
                )}
              </Field>

              <Field data-invalid={Boolean(errors.category)}>
                <FieldLabel
                  htmlFor="listing-category"
                  className="text-sm font-semibold text-ink"
                >
                  Category{" "}
                  <span aria-hidden="true" className="text-brand">
                    *
                  </span>
                </FieldLabel>
                <Select
                  name="category"
                  items={categories}
                  value={values.category || null}
                  onValueChange={(value) =>
                    handleChange("category", value ?? "")
                  }
                  disabled={categories.length === 0}
                >
                  <SelectTrigger
                    id="listing-category"
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={
                      errors.category
                        ? "listing-category-error"
                        : "listing-category-hint"
                    }
                    className="h-11 w-full rounded-lg border-slate-200 bg-white px-3.5 text-sm text-ink data-placeholder:text-muted-foreground"
                  >
                    <SelectValue
                      placeholder={
                        categories.length
                          ? "Select a category"
                          : "No categories available"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category ? (
                  <FieldError
                    id="listing-category-error"
                    errors={[{ message: errors.category }]}
                  />
                ) : (
                  <FieldDescription id="listing-category-hint">
                    {categories.length
                      ? "Pick the closest match."
                      : "Categories are unavailable right now. Refresh the page to try again."}
                  </FieldDescription>
                )}
              </Field>
            </div>

            <Field data-invalid={Boolean(errors.condition)}>
              <FieldLabel
                id="listing-condition-label"
                className="text-sm font-semibold text-ink"
              >
                Condition{" "}
                <span aria-hidden="true" className="text-brand">
                  *
                </span>
              </FieldLabel>
              <RadioGroup
                name="condition"
                value={values.condition}
                onValueChange={(value) =>
                  handleChange("condition", value as ListingCondition)
                }
                aria-labelledby="listing-condition-label"
                aria-describedby={
                  errors.condition
                    ? "listing-condition-error"
                    : "listing-condition-hint"
                }
                className="grid gap-3 sm:grid-cols-2"
              >
                {LISTING_CONDITION_OPTIONS.map((option) => {
                  const id = `listing-condition-${option.value}`;
                  const active = values.condition === option.value;

                  return (
                    <div
                      key={option.value}
                      onClick={() =>
                        handleChange(
                          "condition",
                          option.value as ListingCondition
                        )
                      }
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[[data-slot=radio-group-item]:focus-visible]:ring-3 has-[[data-slot=radio-group-item]:focus-visible]:ring-brand/25",
                        active
                          ? "border-brand bg-brand-soft/60 ring-1 ring-brand/20"
                          : "border-slate-200 bg-white hover:border-brand/40 hover:bg-brand-soft/30"
                      )}
                    >
                      <RadioGroupItem
                        id={id}
                        value={option.value}
                        aria-label={option.label}
                        className="mt-0.5 data-checked:border-brand data-checked:bg-brand"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </RadioGroup>
              {errors.condition ? (
                <FieldError
                  id="listing-condition-error"
                  errors={[{ message: errors.condition }]}
                />
              ) : (
                <FieldDescription id="listing-condition-hint">
                  This badge is shown on your listing card.
                </FieldDescription>
              )}
            </Field>

            <Field data-invalid={Boolean(errors.location)}>
              <FieldLabel
                htmlFor="listing-location"
                className="text-sm font-semibold text-ink"
              >
                Location{" "}
                <span aria-hidden="true" className="text-brand">
                  *
                </span>
              </FieldLabel>
              <InputGroup className="h-11 rounded-lg bg-white">
                <InputGroupAddon align="inline-start" className="pl-3.5">
                  <MapPin
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </InputGroupAddon>
                <InputGroupInput
                  id="listing-location"
                  name="location"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="Area, city"
                  list="listing-location-suggestions"
                  value={values.location}
                  onChange={(event) =>
                    handleChange("location", event.target.value)
                  }
                  onBlur={() => handleBlur("location")}
                  aria-invalid={Boolean(errors.location)}
                  aria-describedby={
                    errors.location
                      ? "listing-location-error"
                      : "listing-location-hint"
                  }
                  className="h-11 text-sm"
                />
              </InputGroup>
              <datalist id="listing-location-suggestions">
                {LISTING_LOCATION_SUGGESTIONS.map((location) => (
                  <option key={location} value={location} />
                ))}
              </datalist>
              {errors.location ? (
                <FieldError
                  id="listing-location-error"
                  errors={[{ message: errors.location }]}
                />
              ) : (
                <FieldDescription id="listing-location-hint">
                  Meet-ups are safer in busy public places.
                </FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </SectionCard>

        <SectionCard
          step={3}
          title="Photos"
          description="Listings with clear photos sell faster. Add up to six."
          icon={ImageIcon}
        >
          <ListingImageUpload
            images={images}
            onChange={handleImagesChange}
            error={errors.images}
          />
        </SectionCard>

        <div className={cn(CARD_CLASS, "p-5 sm:p-6")}>
          {notice === "invalid" ? (
            <Alert
              variant="destructive"
              className="mb-5 border-destructive/30 bg-destructive/5"
            >
              <AlertCircle aria-hidden="true" />
              <AlertTitle>Please check the highlighted fields</AlertTitle>
              <AlertDescription>
                {errorCount} {errorCount === 1 ? "field needs" : "fields need"}{" "}
                attention before this listing can be submitted.
              </AlertDescription>
            </Alert>
          ) : null}

          {notice === "validated" ? (
            <Alert className="mb-5 border-brand/25 bg-brand-soft/60">
              <Info aria-hidden="true" />
              <AlertTitle className="text-brand-dark">
                Nothing was submitted yet
              </AlertTitle>
              <AlertDescription className="text-slate-600">
                This is the Phase 1 static UI. Your details passed the form
                checks and are ready to be connected to the backend in Phase 2.
              </AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Fields marked <span className="text-brand">*</span> are required.
              Nothing is saved in this design phase.
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                render={
                  <Link
                    href={
                      role === "ADMIN"
                        ? "/dashboard/admin"
                        : "/dashboard/listings"
                    }
                  />
                }
                className="h-11 rounded-lg border-slate-200 px-5 text-sm font-semibold text-ink hover:bg-slate-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-11 rounded-lg bg-brand px-6 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
              >
                Submit Listing
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ListingPreviewAside
        values={values}
        images={images}
        categories={categories}
      />
    </form>
  );
}

export { ListingCreateForm };
