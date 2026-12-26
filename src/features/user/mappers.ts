import {
  normalizeUserRole,
  type AdminUser,
  type ApiUser,
} from "./types";

/** Normalizes one backend user row; returns null when it has no id. */
export function toAdminUser(api: ApiUser): AdminUser | null {
  const id = api._id?.trim();

  if (!id) return null;

  return {
    id,
    name: api.name?.trim() || "Unnamed user",
    email: api.email?.trim() || "",
    image: api.image?.trim() || undefined,
    phone: api.phone?.trim() || undefined,
    address: api.address?.trim() || undefined,
    bio: api.bio?.trim() || undefined,
    role: normalizeUserRole(api.role),
    rawRole: api.role?.trim() || undefined,
    sellerStatus: api.sellerStatus?.trim() || undefined,
    createdAt: api.createdAt,
    updatedAt: api.updatedAt,
  };
}
