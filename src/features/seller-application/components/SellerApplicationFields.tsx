"use client";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  SellerApplicationFieldErrors,
  SellerApplicationFieldName,
  SellerApplicationValues,
} from "../types";

type SellerApplicationFieldsProps = {
  values: SellerApplicationValues;
  errors: SellerApplicationFieldErrors;
  onChange: (field: SellerApplicationFieldName, value: string) => void;
  onBlur?: (field: SellerApplicationFieldName) => void;
  disabled?: boolean;
};

/**
 * The extra seller application form shown when someone chooses the seller
 * role. The account keeps the buyer role until an admin approves it.
 */
function SellerApplicationFields({
  values,
  errors,
  onChange,
  onBlur,
  disabled,
}: SellerApplicationFieldsProps) {
  return (
    <div className="rounded-xl border border-brand/20 bg-brand-soft/40 p-4 sm:p-5">
      <p className="text-sm font-semibold text-ink">Seller application</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        Tell the admin about your shop. Your account stays a buyer account
        until the application is approved, and you can keep buying meanwhile.
      </p>

      <FieldGroup className="mt-4 gap-4">
        <Field data-invalid={Boolean(errors.shopName)}>
          <FieldLabel htmlFor="shopName">
            Shop name <span aria-hidden="true">*</span>
          </FieldLabel>
          <Input
            id="shopName"
            name="shopName"
            type="text"
            autoComplete="organization"
            placeholder="e.g. Dhaka Vintage Finds"
            value={values.shopName}
            onChange={(event) => onChange("shopName", event.target.value)}
            onBlur={() => onBlur?.("shopName")}
            aria-invalid={Boolean(errors.shopName)}
            aria-describedby={errors.shopName ? "shopName-error" : undefined}
            disabled={disabled}
            required
            className="h-10 rounded-lg bg-white px-3.5"
          />
          <FieldError
            id="shopName-error"
            errors={errors.shopName ? [{ message: errors.shopName }] : undefined}
          />
        </Field>

        <Field data-invalid={Boolean(errors.phone)}>
          <FieldLabel htmlFor="phone">
            Phone number <span aria-hidden="true">*</span>
          </FieldLabel>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+880 1XXX XXX XXX"
            value={values.phone}
            onChange={(event) => onChange("phone", event.target.value)}
            onBlur={() => onBlur?.("phone")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            disabled={disabled}
            required
            className="h-10 rounded-lg bg-white px-3.5"
          />
          <FieldError
            id="phone-error"
            errors={errors.phone ? [{ message: errors.phone }] : undefined}
          />
        </Field>

        <Field data-invalid={Boolean(errors.address)}>
          <FieldLabel htmlFor="address">
            Shop address <span aria-hidden="true">*</span>
          </FieldLabel>
          <Input
            id="address"
            name="address"
            type="text"
            autoComplete="street-address"
            placeholder="Area, city"
            value={values.address}
            onChange={(event) => onChange("address", event.target.value)}
            onBlur={() => onBlur?.("address")}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? "address-error" : undefined}
            disabled={disabled}
            required
            className="h-10 rounded-lg bg-white px-3.5"
          />
          <FieldError
            id="address-error"
            errors={
              errors.address ? [{ message: errors.address }] : undefined
            }
          />
        </Field>

        <Field data-invalid={Boolean(errors.description)}>
          <FieldLabel htmlFor="description">
            What will you sell? <span aria-hidden="true">*</span>
          </FieldLabel>
          <Textarea
            id="description"
            name="description"
            placeholder="Describe your shop and the items you plan to list."
            value={values.description}
            onChange={(event) => onChange("description", event.target.value)}
            onBlur={() => onBlur?.("description")}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "description-error" : undefined
            }
            disabled={disabled}
            required
            rows={4}
            className="bg-white"
          />
          <FieldError
            id="description-error"
            errors={
              errors.description
                ? [{ message: errors.description }]
                : undefined
            }
          />
        </Field>
      </FieldGroup>
    </div>
  );
}

export { SellerApplicationFields };
