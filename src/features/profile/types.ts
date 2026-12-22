/** Shape returned by the backend user API (`GET/PATCH /api/v1/users/:id`). */
export type ApiProfile = {
  _id?: string;
  name?: string;
  email?: string;
  image?: string;
  phone?: string;
  address?: string;
  bio?: string;
  role?: string;
  createdAt?: string;
  updatedAt?: string;
};

/** A user profile normalized for the settings UI. */
export type Profile = {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  address?: string;
  bio?: string;
  role?: string;
  /** ISO timestamp. */
  createdAt?: string;
};

/** Fields the profile settings form may change. */
export type ProfileUpdate = Partial<
  Pick<Profile, "name" | "image" | "phone" | "address" | "bio">
>;
