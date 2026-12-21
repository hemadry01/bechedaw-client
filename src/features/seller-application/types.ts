export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export type SellerStatus =
  | "NOT_APPLIED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

/** Normalizes the `sellerStatus` auth field into a known value. */
export function getSellerStatus(value?: string | null): SellerStatus {
  switch (typeof value === "string" ? value.toUpperCase() : "") {
    case "PENDING":
      return "PENDING";
    case "APPROVED":
      return "APPROVED";
    case "REJECTED":
      return "REJECTED";
    default:
      return "NOT_APPLIED";
  }
}

export type SellerApplicationUser = {
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

export type SellerApplication = {
  _id: string;
  userId: string;
  shopName: string;
  phone: string;
  address: string;
  description: string;
  status: SellerApplicationStatus;
  createdAt: string;
  updatedAt: string;
  /** Applicant details attached by the admin list API route. */
  user?: SellerApplicationUser | null;
};

export type SellerApplicationValues = {
  shopName: string;
  phone: string;
  address: string;
  description: string;
};

export type SellerApplicationFieldName = keyof SellerApplicationValues;

export type SellerApplicationFieldErrors = Partial<
  Record<SellerApplicationFieldName, string>
>;
