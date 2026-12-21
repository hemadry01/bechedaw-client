import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth, db } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";
import {
  getSellerStatus,
  type SellerApplication,
  type SellerApplicationValues,
} from "@/features/seller-application/types";
import { validateSellerApplication } from "@/features/seller-application/validation";

const API_BASE_URL = process.env.BASE_URL;

function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The seller application service is unavailable." },
    { status: 502 }
  );
}

async function getSessionUser(request: Request) {
  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  return session?.user ?? null;
}

function toObjectId(value: string) {
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
}

/**
 * Admin listing of every seller application, enriched with the applicant's
 * name and email from the auth user collection.
 */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const user = await getSessionUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Sign in to view seller applications." },
      { status: 401 }
    );
  }

  if (getUserRole(user.role) !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only admins can review seller applications." },
      { status: 403 }
    );
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/seller-application`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: SellerApplication[];
    } | null;

    if (!response.ok || !payload) {
      return NextResponse.json(
        payload ?? {
          success: false,
          message: "Unexpected response from the seller application service.",
        },
        { status: response.status }
      );
    }

    const applications = Array.isArray(payload.data) ? payload.data : [];
    const userIds = applications
      .map((application) => toObjectId(String(application.userId)))
      .filter((id): id is ObjectId => id !== null);

    const users =
      userIds.length > 0
        ? await db
            .collection("user")
            .find({ _id: { $in: userIds } })
            .toArray()
        : [];
    const usersById = new Map(users.map((item) => [String(item._id), item]));

    return NextResponse.json({
      ...payload,
      data: applications.map((application) => {
        const applicant = usersById.get(String(application.userId));

        return {
          ...application,
          user: applicant
            ? {
                name: applicant.name ?? null,
                email: applicant.email ?? null,
                role: applicant.role ?? null,
              }
            : null,
        };
      }),
    });
  } catch {
    return serviceUnavailable();
  }
}

/**
 * Submits a seller application for the signed-in user.
 * The account keeps the BUY role until an admin approves the application.
 */
export async function POST(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const user = await getSessionUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Sign in to apply as a seller." },
      { status: 401 }
    );
  }

  const sellerStatus = getSellerStatus(user.sellerStatus);

  if (sellerStatus === "PENDING") {
    return NextResponse.json(
      {
        success: false,
        message: "Your seller application is already awaiting review.",
      },
      { status: 409 }
    );
  }

  if (sellerStatus === "APPROVED" || getUserRole(user.role) === "SELL") {
    return NextResponse.json(
      { success: false, message: "You are already a seller." },
      { status: 409 }
    );
  }

  const body = (await request.json().catch(() => null)) as Partial<
    Record<keyof SellerApplicationValues, unknown>
  > | null;
  const values: SellerApplicationValues = {
    shopName: typeof body?.shopName === "string" ? body.shopName.trim() : "",
    phone: typeof body?.phone === "string" ? body.phone.trim() : "",
    address: typeof body?.address === "string" ? body.address.trim() : "",
    description:
      typeof body?.description === "string" ? body.description.trim() : "",
  };
  const validationErrors = validateSellerApplication(values);
  const firstError = Object.values(validationErrors)[0];

  if (firstError) {
    return NextResponse.json(
      { success: false, message: firstError },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/seller-application`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...values, userId: user.id }),
      }
    );
    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
      data?: SellerApplication;
    } | null;

    if (response.ok && payload?.success !== false) {
      const userId = toObjectId(user.id);

      if (userId) {
        await db
          .collection("user")
          .updateOne(
            { _id: userId },
            { $set: { sellerStatus: "PENDING" } }
          );
      }
    }

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the seller application service.",
      },
      { status: response.status }
    );
  } catch {
    return serviceUnavailable();
  }
}
