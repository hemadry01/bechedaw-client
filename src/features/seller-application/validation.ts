import type {
  SellerApplicationFieldErrors,
  SellerApplicationFieldName,
  SellerApplicationValues,
} from "./types";

export const EMPTY_SELLER_APPLICATION: SellerApplicationValues = {
  shopName: "",
  phone: "",
  address: "",
  description: "",
};

const PHONE_PATTERN = /^\+?[\d\s()-]{10,}$/;

export function validateSellerApplicationField(
  field: SellerApplicationFieldName,
  values: SellerApplicationValues
): string | undefined {
  const value = values[field].trim();

  switch (field) {
    case "shopName":
      if (!value) return "Shop name is required.";
      if (value.length < 2) return "Shop name must be at least 2 characters.";
      return undefined;
    case "phone":
      if (!value) return "Phone number is required.";
      if (!PHONE_PATTERN.test(value)) {
        return "Enter a valid phone number.";
      }
      return undefined;
    case "address":
      if (!value) return "Address is required.";
      if (value.length < 5) return "Address must be at least 5 characters.";
      return undefined;
    case "description":
      if (!value) return "Shop description is required.";
      if (value.length < 10) {
        return "Description must be at least 10 characters.";
      }
      return undefined;
  }
}

export function validateSellerApplication(
  values: SellerApplicationValues
): SellerApplicationFieldErrors {
  const fields: SellerApplicationFieldName[] = [
    "shopName",
    "phone",
    "address",
    "description",
  ];
  const errors: SellerApplicationFieldErrors = {};

  for (const field of fields) {
    const message = validateSellerApplicationField(field, values);
    if (message) errors[field] = message;
  }

  return errors;
}
