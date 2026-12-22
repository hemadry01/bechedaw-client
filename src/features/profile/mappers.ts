import type { ApiProfile, Profile } from "./types";

/** Normalizes a backend user profile. Returns null when it has no id. */
export function toProfile(api: ApiProfile): Profile | null {
  if (!api?._id) return null;

  return {
    id: api._id,
    name: api.name?.trim() ?? "",
    email: api.email?.trim() ?? "",
    image: api.image?.trim() || undefined,
    phone: api.phone?.trim() || undefined,
    address: api.address?.trim() || undefined,
    bio: api.bio?.trim() || undefined,
    role: api.role,
    createdAt: api.createdAt,
  };
}
