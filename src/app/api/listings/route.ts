import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth, db } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

const API_BASE_URL = process.env.BASE_URL;

const MAX_IMAGES = 6;

type CreateListingBody = {
  title?: unknown;
  description?: unknown;
  price?: unknown;
  categoryId?: unknown;
  condition?: unknown;
  location?: unknown;
  images?: unknown;
  sellerId?: unknown;
};

function badRequest(message: string) {
  return NextResponse.json({ success: false, message }, { status: 400 });
}

function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The marketplace service is unavailable." },
    { status: 502 }
  );
}

/**
 * Creates a listing through the Bechedaw listings API.
 *
 * Admins must pick the seller account (verified server-side); sellers always
 * create listings for themselves, whatever the request body says.
 */
export async function POST(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to create a listing." },
      { status: 401 }
    );
  }

  const role = getUserRole(session.user.role);

  if (role !== "ADMIN" && role !== "SELL") {
    return NextResponse.json(
      {
        success: false,
        message: "Only sellers and admins can create listings.",
      },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | CreateListingBody
    | null;

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description =
    typeof body?.description === "string" ? body.description.trim() : "";
  const price = Number(body?.price);
  const categoryId =
    typeof body?.categoryId === "string" ? body.categoryId : "";
  const condition = body?.condition;
  const location =
    typeof body?.location === "string" ? body.location.trim() : "";
  const images = Array.isArray(body?.images)
    ? [
        ...new Set(
          body.images.filter(
            (image): image is string =>
              typeof image === "string" && /^https?:\/\/\S+$/.test(image)
          )
        ),
      ]
    : [];

  if (title.length < 3) {
    return badRequest("Title must be at least 3 characters.");
  }

  if (!description) {
    return badRequest("Description is required.");
  }

  if (!Number.isFinite(price) || price <= 0) {
    return badRequest("Price must be a positive number.");
  }

  if (!ObjectId.isValid(categoryId)) {
    return badRequest("Choose a valid category.");
  }

  if (condition !== "new" && condition !== "used") {
    return badRequest("Condition must be new or used.");
  }

  if (!location) {
    return badRequest("Location is required.");
  }

  if (images.length === 0) {
    return badRequest("Add at least one photo of the item.");
  }

  if (images.length > MAX_IMAGES) {
    return badRequest(`Add at most ${MAX_IMAGES} photos.`);
  }

  let sellerId: string;

  if (role === "ADMIN") {
    sellerId = typeof body?.sellerId === "string" ? body.sellerId : "";

    if (!ObjectId.isValid(sellerId)) {
      return badRequest("Choose the seller account for this listing.");
    }

    const seller = await db
      .collection("user")
      .findOne({ _id: new ObjectId(sellerId) }, { projection: { _id: 1 } });

    if (!seller) {
      return badRequest("The selected seller account no longer exists.");
    }
  } else {
    sellerId = session.user.id;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/listings`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        description,
        price,
        categoryId,
        condition,
        location,
        images,
        sellerId,
      }),
    });
    const payload = await response.json().catch(() => null);

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the marketplace service.",
      },
      { status: response.status }
    );
  } catch {
    return serviceUnavailable();
  }
}
