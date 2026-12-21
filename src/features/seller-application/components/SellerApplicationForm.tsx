"use client";

import * as React from "react";
import { Info } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { submitSellerApplication } from "../client";
import {
  EMPTY_SELLER_APPLICATION,
  validateSellerApplication,
} from "../validation";
import type {
  SellerApplicationFieldErrors,
  SellerApplicationFieldName,
  SellerApplicationValues,
} from "../types";
import { SellerApplicationFields } from "./SellerApplicationFields";

type SellerApplicationFormProps = {
  onSubmitted?: () => void | Promise<void>;
};

/** Standalone application form used from the buyer dashboard. */
function SellerApplicationForm({ onSubmitted }: SellerApplicationFormProps) {
  const [values, setValues] = React.useState<SellerApplicationValues>(
    EMPTY_SELLER_APPLICATION
  );
  const [errors, setErrors] = React.useState<SellerApplicationFieldErrors>({});
  const [notice, setNotice] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  function handleChange(field: SellerApplicationFieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setNotice(null);
  }

  function handleBlur(field: SellerApplicationFieldName) {
    const message = validateSellerApplication(values)[field];
    setErrors((current) => ({ ...current, [field]: message }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateSellerApplication(values);
    setErrors(validationErrors);
    setNotice(null);

    if (Object.keys(validationErrors).length > 0) {
      const firstInvalidField = (
        ["shopName", "phone", "address", "description"] as const
      ).find((field) => validationErrors[field]);
      if (firstInvalidField) {
        document.getElementById(firstInvalidField)?.focus();
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await submitSellerApplication(values);

      if (error) {
        setNotice(error);
        return;
      }

      setValues(EMPTY_SELLER_APPLICATION);
      setErrors({});
      await onSubmitted?.();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate>
      {notice && (
        <Alert
          variant="destructive"
          className="mb-4 border-destructive/30 bg-destructive/5"
        >
          <Info aria-hidden="true" />
          <AlertTitle>Application not submitted</AlertTitle>
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      <SellerApplicationFields
        values={values}
        errors={errors}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={isSubmitting}
      />

      <Button
        type="submit"
        disabled={isSubmitting}
        className="mt-4 h-10 w-full rounded-lg bg-brand text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark sm:w-auto"
      >
        {isSubmitting && <Spinner className="size-4" />}
        {isSubmitting ? "Submitting..." : "Submit application"}
      </Button>
    </form>
  );
}

export { SellerApplicationForm };
